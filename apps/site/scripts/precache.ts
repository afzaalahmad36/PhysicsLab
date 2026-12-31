// After `next build` and site-files.ts: lists every exported file the offline site needs, with a
// content hash, and writes out/sw.js (the worker with that list inside).
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { outDir } from "./out-dir.ts";

export interface PrecacheEntry {
  /** The URL path a browser requests, e.g. "/lab/pendulum/" or "/_next/static/chunks/a.js". */
  url: string;
  /** First 16 hex characters of the SHA-256 of the file's bytes. */
  hash: string;
}

/** Files that are not precached: the worker itself, server files, and what nothing fetches. */
const EXCLUDED = [
  /^sw\.js$/,
  /^_headers$/,
  /^robots\.txt$/,
  /^sitemap\.xml$/,
  // Next's route data for client-side navigation. The site uses plain links, so nothing asks for
  // these (e2e/offline.spec.ts checks that no page does).
  // This includes the per-page files in a `__next.*` folder (`__next.x/lab/pendulum/__PAGE__.txt`), which
  // an earlier pattern, matching only the last path segment, let through (Phase 5F, about 38 KB gzip).
  /(^|\/)__next[^/]*(\/|$)/,
  /(^|\/)index\.txt$/,
  // Error pages the browser never navigates to by itself.
  /^404\.html$/,
  /^404\//,
  /^_not-found\//,
  // Embeds are for other sites' pages, which are online (ADR-014). Their pages and route files.
  /^embed\//,
];

/**
 * A lab kept out of the install and cached on its first online visit (ADR-015). It owns its pages and
 * the build files that only its pages (and what they load) use. Shared files stay in the install.
 */
export interface DeferredLab {
  id: string;
  /** Exported files (under out/, "/"-separated) that are this lab's pages. */
  pages: RegExp[];
  /** For a language (ADR-018): the path its pages live under, such as "/ur/". */
  root?: string;
  /**
   * For a language: text found only in its catalog file. The English labs' code names that file (LocaleGate can load
   * it), so what refers to it would put it in the install. English pages never fetch it.
   */
  catalogMarker?: string;
}

/**
 * A language kept out of the install and saved on the first visit to one of its pages (ADR-018). Add it to
 * DEFERRED_LABS with the locale. Only for a language whose pages use no deferred lab's files.
 */
export const deferredLocale = (segment: string, catalogMarker: string): DeferredLab => ({
  id: `locale-${segment}`,
  pages: [new RegExp(`^${segment}/`)],
  root: `/${segment}/`,
  catalogMarker,
});

/** Waves, the ripple tank and circuits, each with its theory page. */
export const DEFERRED_LABS: readonly DeferredLab[] = [
  { id: "waves", pages: [/^lab\/waves\//, /^theory\/waves\//] },
  { id: "ripple", pages: [/^lab\/ripple\//, /^theory\/ripple\//] },
  { id: "circuit", pages: [/^lab\/circuit\//, /^theory\/circuit\//] },
];

export interface PrecacheGroup {
  id: string;
  /** The URLs a visit to the lab navigates to; arriving at one fills the group. */
  pageUrls: string[];
  entries: PrecacheEntry[];
  /** A language's own path and offline page. */
  root?: string;
}

export interface PrecachePlan {
  /** Fetched when the worker installs. */
  core: PrecacheEntry[];
  groups: PrecacheGroup[];
}

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

/** The URL a browser uses for an exported file: folders end in a slash, index.html is the folder. */
function urlFor(rel: string): string {
  if (rel === "index.html") return "/";
  if (rel.endsWith("/index.html")) return "/" + rel.slice(0, -"index.html".length);
  return "/" + rel;
}

const listed = (outDir: string) =>
  walk(outDir)
    .map((path) => relative(outDir, path).split(sep).join("/"))
    .filter((rel) => !EXCLUDED.some((pattern) => pattern.test(rel)));

const entryOf = (outDir: string, rel: string): PrecacheEntry => ({
  url: urlFor(rel),
  hash: createHash("sha256").update(readFileSync(join(outDir, rel))).digest("hex").slice(0, 16),
});

const byUrl = (a: PrecacheEntry, b: PrecacheEntry) => (a.url < b.url ? -1 : 1);

/** A path to a build file as written inside another file ("static/chunks/a.js" or "chunks/a.js"). */
const REFERENCE = /(?:static\/)?((?:chunks|css|media)\/[A-Za-z0-9_.~-]+\.(?:js|css|woff2?|svg))/g;

/** Everything under _next/static that the roots load, directly or through other files, stopping at `skip`. */
function reachable(
  outDir: string,
  roots: readonly string[],
  statics: Map<string, string>,
  skip: (rel: string) => boolean,
): Set<string> {
  const seen = new Set<string>();
  const queue = [...roots];
  while (queue.length > 0) {
    const rel = queue.pop() as string;
    for (const match of readFileSync(join(outDir, rel), "utf8").matchAll(REFERENCE)) {
      const file = statics.get(match[1] as string);
      if (file !== undefined && !seen.has(file) && !skip(file)) {
        seen.add(file);
        queue.push(file);
      }
    }
  }
  return seen;
}

/**
 * Splits the export. A deferred lab gets its pages and the build files reachable from its pages and
 * from no page of the install, so a file two labs use is never deferred.
 */
export function buildPlan(outDir: string, labs: readonly DeferredLab[] = DEFERRED_LABS): PrecachePlan {
  const files = listed(outDir);
  const owner = (rel: string) => labs.find((lab) => lab.pages.some((pattern) => pattern.test(rel)));
  const statics = new Map(
    files
      .filter((rel) => rel.startsWith("_next/static/"))
      .map((rel) => [rel.slice("_next/static/".length), rel] as const),
  );
  const pages = files.filter((rel) => rel.endsWith(".html"));
  // A language's catalog belongs to it whatever names it, so the search from other pages stops there.
  const catalogs = new Map<string, DeferredLab>();
  for (const lab of labs) {
    const { catalogMarker } = lab;
    if (catalogMarker === undefined) continue;
    const found = [...statics.values()].filter(
      (rel) => rel.endsWith(".js") && readFileSync(join(outDir, rel), "utf8").includes(catalogMarker),
    );
    if (found.length === 0 && pages.some((rel) => owner(rel) === lab)) {
      throw new Error(`precache: no file holds the catalog marker of ${lab.id}`);
    }
    for (const rel of found) catalogs.set(rel, lab);
  }
  const reachedBy = (selected: readonly string[], lab?: DeferredLab) =>
    reachable(outDir, selected, statics, (rel) => catalogs.has(rel) && catalogs.get(rel) !== lab);

  const inCore = reachedBy(pages.filter((rel) => owner(rel) === undefined));
  const deferred = new Map<string, DeferredLab>(catalogs);
  for (const lab of labs) {
    const own = reachedBy(pages.filter((rel) => owner(rel) === lab), lab);
    for (const rel of own) if (!inCore.has(rel) && !deferred.has(rel)) deferred.set(rel, lab);
  }
  // Reached by two deferred labs and by no core page: both need it, so it is not a lab's own.
  for (const lab of labs) {
    for (const rel of reachedBy(pages.filter((page) => owner(page) === lab), lab)) {
      const first = deferred.get(rel);
      if (first && first !== lab) deferred.delete(rel);
    }
  }

  const groupOf = (rel: string) => owner(rel) ?? deferred.get(rel);
  return {
    core: files.filter((rel) => groupOf(rel) === undefined).map((rel) => entryOf(outDir, rel)).sort(byUrl),
    groups: labs.map((lab) => ({
      id: lab.id,
      pageUrls: files
        .filter((rel) => rel.endsWith(".html") && owner(rel) === lab)
        .map(urlFor)
        .sort(),
      entries: files
        .filter((rel) => groupOf(rel) === lab)
        .map((rel) => entryOf(outDir, rel))
        .sort(byUrl),
      ...(lab.root === undefined ? {} : { root: lab.root }),
    })),
  };
}

/** What the worker installs. */
export const buildPrecache = (outDir: string, labs?: readonly DeferredLab[]): PrecacheEntry[] =>
  buildPlan(outDir, labs).core;

/** Changes whenever any listed file's content, or the list itself, changes. A lab's files count too. */
export const versionOf = (entries: readonly PrecacheEntry[], groups: readonly PrecacheGroup[] = []): string =>
  createHash("sha256")
    .update(
      [...entries, ...groups.flatMap((group) => group.entries)]
        .map((entry) => `${entry.url} ${entry.hash}`)
        .join("\n"),
    )
    .digest("hex")
    .slice(0, 12);

const filesOf = (entries: readonly PrecacheEntry[]) =>
  Object.fromEntries(entries.map((entry) => [entry.url, entry.hash]));

/** The worker source with its version and file lists filled in. */
export function workerSource(
  template: string,
  entries: readonly PrecacheEntry[],
  groups: readonly PrecacheGroup[] = [],
): string {
  return template
    .replace("__VERSION__", versionOf(entries, groups))
    .replace("/*FILES*/ {}", JSON.stringify(filesOf(entries)))
    .replace(
      "/*GROUPS*/ []",
      JSON.stringify(
        groups.map(({ id, pageUrls, entries: own, root }) => ({
          id,
          pages: pageUrls,
          files: filesOf(own),
          ...(root === undefined ? {} : { root, offline: `${root}offline/` }),
        })),
      ),
    );
}

/** Writes sw.js into an export folder; returns what it installs. */
export function writeWorker(
  outDir: string,
  template: string,
  labs?: readonly DeferredLab[],
): PrecacheEntry[] {
  const { core, groups } = buildPlan(outDir, labs);
  writeFileSync(join(outDir, "sw.js"), workerSource(template, core, groups));
  return core;
}

if (import.meta.main) {
  const out = outDir();
  const template = readFileSync(join(import.meta.dirname, "sw-template.js"), "utf8");
  const entries = writeWorker(out, template);
  const { groups } = buildPlan(out);
  console.log(
    `precache: ${entries.length} files, version ${versionOf(entries, groups)}` +
      groups.map((group) => `; ${group.id}: ${group.entries.length} files on first visit`).join(""),
  );
}
