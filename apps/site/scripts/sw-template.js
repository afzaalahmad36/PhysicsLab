/* global self, caches, fetch, URL, setTimeout, clearTimeout, Response */
// PhysicsLab service worker. Hand-written. `scripts/precache.ts` replaces the placeholder below with
// the list of every exported file and a version made from their hashes, and writes out/sw.js.
// It stores no user data and sets no cookies. A new worker waits; it takes over on the first visit
// after every tab of the site has closed (it never takes over early).
const VERSION = "__VERSION__";
// url -> content hash. The hashes make VERSION change whenever any file does.
const MANIFEST = /*FILES*/ {};
const FILES = Object.keys(MANIFEST);
// Labs and languages kept out of the install (ADR-015, ADR-018): [{ id, pages: [urls], files: { url: hash } }].
// Their files are fetched in the background on the first online visit to one of their pages, then served from the
// cache. A language also has { root: "/ur/", offline: "/ur/offline/" }: its own offline page.
const GROUPS = /*GROUPS*/ [];
const deferred = new Set();
GROUPS.forEach((group) => Object.keys(group.files).forEach((path) => deferred.add(path)));
const filling = new Map();
const OFFLINE = "/offline/";
const PREFIX = "physicslab-";
const CACHE = PREFIX + VERSION;
// On a slow or half-dead connection a page request should not hang until the browser gives up.
const NETWORK_WAIT_MS = 4000;
// How long an install waits for groups. What is still missing then is fetched on the next visit.
const GROUP_WAIT_MS = 20000;
const paths = new Set(FILES);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        Promise.all(
          FILES.map((path) =>
            // "reload": never fill the cache from the browser's HTTP cache.
            fetch(path, { cache: "reload" }).then((response) => {
              if (!response.ok) throw new Error(path + " " + response.status);
              return cache.put(path, response);
            }),
          ),
        ),
      )
      // One file failing fails the install, so a half-filled cache is never used.
      .catch((error) => caches.delete(CACHE).then(() => Promise.reject(error)))
      .then(saveGroups),
  );
});

/**
 * The groups this device should have now (ADR-018): those of the pages open at this moment, because a first-ever
 * visit was requested before there was a worker to see it, and those the previous version had saved.
 */
function wantedGroups() {
  const open = self.clients.matchAll({ type: "window", includeUncontrolled: true });
  const saved = caches
    .keys()
    .then((names) =>
      Promise.all(
        names
          .filter((name) => name.startsWith(PREFIX) && name !== CACHE)
          .map((name) => caches.open(name).then((cache) => cache.keys())),
      ),
    );
  return Promise.all([open, saved]).then(([tabs, requests]) => {
    const seen = new Set([...tabs, ...requests.flat()].map(({ url }) => new URL(url).pathname));
    return GROUPS.filter((group) => group.pages.some((path) => seen.has(path)));
  });
}

/** Part of the install, after the core is safe. It never fails the install and never holds it for long. */
function saveGroups() {
  return Promise.race([
    wantedGroups().then((groups) => Promise.all(groups.map(fillGroup))),
    new Promise((resolve) => setTimeout(resolve, GROUP_WAIT_MS)),
  ]).catch(() => {});
}

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names.filter((n) => n.startsWith(PREFIX) && n !== CACHE).map((n) => caches.delete(n)),
        ),
      ),
  );
});

/** Fetches what the group still lacks. A failure is ignored: the next visit tries the rest again. */
function fillGroup(group) {
  if (!filling.has(group.id)) {
    const fetchMissing = (cache) =>
      Promise.all(
        Object.keys(group.files).map((path) =>
          cache.match(path).then(
            (hit) =>
              hit ||
              fetch(path, { cache: "reload" }).then((response) => {
                if (!response.ok) throw new Error(path + " " + response.status);
                return cache.put(path, response);
              }),
          ),
        ),
      );
    filling.set(
      group.id,
      caches
        .open(CACHE)
        .then(fetchMissing)
        .catch(() => {})
        .then(() => {
          filling.delete(group.id);
        }),
    );
  }
  return filling.get(group.id);
}

const fromCache = (request) => caches.open(CACHE).then((cache) => cache.match(request, { ignoreSearch: true }));

/** The offline page in the language of the address, if it is saved; otherwise the English one. */
function offlinePage(request) {
  const { pathname } = new URL(request.url);
  const language = GROUPS.find((group) => group.root && pathname.startsWith(group.root));
  return (language ? fromCache(language.offline) : Promise.resolve()).then((hit) => hit || fromCache(OFFLINE));
}

/** Pages: the network if it answers in time, otherwise this version's copy, otherwise an offline page. */
function page(request) {
  return new Promise((resolve) => {
    let settled = false;
    const fallback = () =>
      fromCache(request)
        .then((hit) => hit || offlinePage(request))
        .then((hit) => hit || Response.error());
    const finish = (response) => {
      if (!settled) {
        settled = true;
        resolve(response);
      }
    };
    const timer = setTimeout(() => fallback().then(finish), NETWORK_WAIT_MS);
    fetch(request).then(
      (response) => {
        clearTimeout(timer);
        // A server error is not an answer worth showing over a good cached page.
        if (response.status >= 500) fallback().then((hit) => finish(hit || response));
        else finish(response);
      },
      () => {
        clearTimeout(timer);
        fallback().then(finish);
      },
    );
  });
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(page(request));
    const group = GROUPS.find((g) => g.pages.indexOf(url.pathname) >= 0);
    if (group) event.waitUntil(fillGroup(group));
  } else if (paths.has(url.pathname) || deferred.has(url.pathname)) {
    // Files of this version, hashed or fixed: cache-first, the network if somehow missing.
    event.respondWith(fromCache(request).then((hit) => hit || fetch(request)));
  }
});
