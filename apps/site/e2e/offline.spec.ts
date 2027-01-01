// Phase 4A: the service worker. Each test runs its own server so that it can be stopped (the
// network really goes away) and so that "a new build" can be simulated by changing a copy of the
// export. Chromium only; Firefox and WebKit run the smoke specs without the worker's claims.
import type { BrowserContext, Page } from "@playwright/test";
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import {
  buildPlan,
  buildPrecache,
  DEFERRED_LABS,
  deferredLocale,
  writeWorker,
  type DeferredLab,
} from "../scripts/precache";
import { expect, test } from "./helpers";
import { serve, type RunningServer } from "./static-server";

const OUT = resolve(import.meta.dirname, "../out");
const TEMPLATE = readFileSync(resolve(import.meta.dirname, "../scripts/sw-template.js"), "utf8");
const PAGES = [
  "/",
  "/lab/projectile/",
  "/lab/pendulum/",
  "/lab/spring-mass/",
  "/theory/projectile/",
  "/theory/pendulum/",
  "/theory/spring-mass/",
];
const kb = (bytes: number) => `${(bytes / 1000).toFixed(1)} KB`;

/** The file in the export that a URL path names. */
const fileOf = (url: string) =>
  url === "/" ? "index.html" : url.endsWith("/") ? `${url.slice(1)}index.html` : url.slice(1);

/** Waits until the worker is installed (its cache filled) and active; returns its state. */
const workerReady = (page: Page) =>
  page.evaluate(async () => {
    const worker = (await navigator.serviceWorker.ready).active;
    while (worker && worker.state !== "activated") {
      await new Promise((done) => worker.addEventListener("statechange", done, { once: true }));
    }
    return worker?.state;
  });

const cacheNames = (page: Page) => page.evaluate(() => caches.keys());

const cachedPaths = (page: Page, name: string) =>
  page.evaluate(
    async (cacheName) =>
      (await (await caches.open(cacheName)).keys()).map((request) => new URL(request.url).pathname),
    name,
  );

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

async function visitAll(page: Page, origin: string) {
  for (const path of PAGES) {
    await page.goto(origin + path);
    await expect(page.locator("main")).toBeVisible();
  }
}

test("the export lists every file, within the worker cap", async () => {
  const { core: entries, groups } = buildPlan(OUT);
  const listed = new Set([...entries, ...groups.flatMap((group) => group.entries)].map((entry) => entry.url));
  const worker = readFileSync(join(OUT, "sw.js"), "utf8");

  // ADR-015: a deferred lab's group stays under 150 KB gzip. A group is fetched on a first visit.
  for (const group of groups) {
    const size = group.entries.reduce(
      (sum, entry) => sum + gzipSync(readFileSync(join(OUT, fileOf(entry.url))), { level: 9 }).length,
      0,
    );
    console.log(`Deferred lab ${group.id}: ${group.entries.length} files, ${kb(size)} gzip, cap 150.0 KB`);
    expect(size).toBeLessThan(150_000);
  }

  // Every file of the build output, lazy chunks included, is precached or in a deferred group.
  const built = walk(join(OUT, "_next/static")).map(
    (file) => "/" + relative(OUT, file).split("\\").join("/"),
  );
  expect(built.filter((url) => !listed.has(url))).toEqual([]);
  for (const url of listed) expect(worker, url).toContain(`"${url}"`);
  for (const url of [...PAGES, "/offline/", "/manifest.webmanifest"]) {
    expect(listed.has(url), url).toBe(true);
  }

  const bytes = entries.map((entry) => readFileSync(join(OUT, fileOf(entry.url))));
  const raw = bytes.reduce((sum, body) => sum + body.length, 0);
  const zipped = bytes.reduce((sum, body) => sum + gzipSync(body, { level: 9 }).length, 0);
  console.log(`Precache: ${entries.length} files, ${kb(raw)} raw, ${kb(zipped)} gzip (level 9)`);
  const workerSize = gzipSync(readFileSync(join(OUT, "sw.js")), { level: 9 }).length;
  console.log(`sw.js: ${kb(workerSize)} gzip, cap 8.0 KB`);
  expect(workerSize).toBeLessThan(8000);
  // ADR-010: the whole precache stays under 500 KB gzip, raised from 460 for the spring lab and final
  // for it. Past 490 KB the owner is to be told before more is built.
  expect(zipped).toBeLessThan(500_000);
});

test("the production export has no pseudo-locale file, picker, sitemap entry or precache entry", () => {
  // Phase 4B: xx-rtl exists only in a test build (out-test/). English is the only locale shipped.
  const files = walk(OUT).map((file) => relative(OUT, file).split("\\").join("/"));
  expect(files.filter((file) => /xx-rtl/i.test(file))).toEqual([]);
  expect(buildPrecache(OUT).filter((entry) => /xx-rtl/i.test(entry.url))).toEqual([]);
  for (const file of ["sw.js", "sitemap.xml", "robots.txt", "index.html", "lab/pendulum/index.html"]) {
    const text = readFileSync(join(OUT, file), "utf8");
    expect(text, file).not.toMatch(/xx-rtl|language-picker/i);
  }
});

test("nothing fetches route data files, which the worker does not precache", async ({ page }) => {
  const server = await serve(OUT);
  const asked: string[] = [];
  page.on("request", (request) => {
    if (/\/__next[^/]*$|\/index\.txt$/.test(new URL(request.url()).pathname)) {
      asked.push(request.url());
    }
  });
  try {
    await visitAll(page, server.origin);
    await page.goto(`${server.origin}/lab/pendulum/?mode=measure`);
    await expect(page.getByTestId("measure")).toBeVisible();
    await page.waitForLoadState("networkidle");
  } finally {
    await server.stop();
  }
  expect(asked).toEqual([]);
});

test.describe("offline after one online visit", () => {
  let server: RunningServer;

  test.beforeEach(async ({ page }) => {
    server = await serve(OUT);
    await visitAll(page, server.origin);
    expect(await workerReady(page)).toBe("activated");
    // The install filled the cache before the worker became active.
    expect(await cacheNames(page)).toHaveLength(1);
    await server.stop();
  });

  test("every page reloads, with KaTeX fonts and the manifest from the device", async ({ page }) => {
    for (const path of PAGES) {
      await page.goto(server.origin + path);
      await expect(page.locator("main")).toBeVisible();
      await page.reload();
      await expect(page.locator("main")).toBeVisible();
    }
    await page.goto(`${server.origin}/theory/pendulum/`);
    await expect(page.locator(".katex").first()).toBeVisible();
    const fonts = await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].filter((face) => face.status === "loaded").map((f) => f.family);
    });
    expect(fonts.join(" ")).toContain("KaTeX_Main");
    const manifest = await page.evaluate(async () => (await fetch("/manifest.webmanifest")).json());
    expect(manifest).toMatchObject({ display: "standalone", scope: "/", start_url: "/" });
  });

  test("a page that was never saved shows the offline page", async ({ page }) => {
    await page.goto(`${server.origin}/never-saved/`);
    await expect(page.getByRole("heading", { name: "You are offline" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Simple pendulum" })).toBeVisible();
  });

  test("the projectile lab works: parameters, prediction and Measure mode", async ({ page }) => {
    const { origin } = server;
    await page.goto(`${origin}/lab/projectile/?mode=guided&speedMps=25`);
    await expect(page.getByTestId("results")).toHaveText(/Range: 63\.7 m/);
    const speed = page.getByRole("spinbutton", { name: "Speed (m/s)" });
    await speed.fill("40");
    await speed.press("Enter");
    await expect(page.getByTestId("results")).toHaveText(/Range: 163\.1 m/);

    // A bare URL starts a question: the prediction chunk loads and an answer can be committed.
    await page.goto(`${origin}/lab/projectile/`);
    await page.locator('input[value="x4"]').check();
    await page.getByRole("button", { name: "Lock in my answer" }).click();
    await expect(page.getByTestId("your-prediction")).toBeVisible();

    await page.goto(`${origin}/lab/projectile/?mode=measure&seed=4242`);
    await expect(page.getByTestId("measure")).toBeVisible();
  });

  test("the spring lab works: parameters, prediction, Measure mode and its theory page", async ({
    page,
  }) => {
    const { origin } = server;
    await page.goto(`${origin}/lab/spring-mass/?mode=guided&massKg=2`);
    await expect(page.getByTestId("results")).toContainText("Period 1.987 s");

    // The prediction chunk loads from the device, and an answer can be committed.
    await page.getByRole("button", { name: "Start a prediction" }).click();
    await page.locator('input[value="double"]').check();
    await page.getByRole("button", { name: "Lock in my answer" }).click();
    await expect(page.getByTestId("your-prediction")).toBeVisible();

    // Measure mode: readings, a fit with its chart, and the reveal.
    await page.goto(`${origin}/lab/spring-mass/?v=1&mode=measure&seed=4242`);
    await expect(page.getByTestId("measure")).toBeVisible();
    const panel = async (name: string) => {
      const tab = page.getByRole("tab", { name });
      if (await tab.count()) await tab.click();
    };
    for (const mass of ["0.5", "1", "2"]) {
      await panel("Instrument");
      await page.getByRole("spinbutton", { name: "Mass m (kg)" }).fill(mass);
      await page.getByRole("button", { name: /^Time \d+/ }).click();
    }
    await panel("Graph");
    await page.getByRole("button", { name: "Fit a line" }).click();
    await expect(page.getByTestId("fit")).toContainText("k = 4π² / slope");
    await expect(page.locator("[data-testid=measure] canvas")).toBeVisible();
    await page.getByRole("button", { name: "Reveal true values" }).click();
    await expect(page.getByTestId("truth")).toContainText("True stiffness");

    await page.goto(`${origin}/theory/spring-mass/`);
    await expect(page.locator(".katex").first()).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mass on a spring: the theory");
  });

  test("the projector view works offline, with its shortcuts", async ({ page }) => {
    for (const path of ["/lab/projectile/", "/lab/pendulum/"]) {
      await page.goto(`${server.origin}${path}?mode=free&view=projector`);
      await expect(page.getByTestId("projector")).toBeVisible();
      await page.keyboard.press("Space");
      await expect
        .poll(async () => Number(await page.getByTestId("timeline").inputValue()))
        .toBeGreaterThan(0.2);
      await page.keyboard.press("r");
      expect(Number(await page.getByTestId("timeline").inputValue())).toBe(0);
    }
  });

  // Embeds are not precached (ADR-014): offline they show the offline page, as any unsaved page does.
  test("the link builder and a locked link work offline; an embed page does not", async ({ page }) => {
    const { origin } = server;
    await page.goto(`${origin}/lab/pendulum/?mode=free&lengthM=2&lock=lengthM`);
    await expect(page.getByTestId("timeline")).toBeVisible();
    await expect(page.getByText("Set by your teacher")).toBeVisible();
    await page.goto(`${origin}/embed/projectile/`);
    await expect(page.getByRole("heading", { name: "You are offline" })).toBeVisible();
    await page.goto(`${origin}/teacher/`);
    await page.getByRole("radio", { name: "Simple pendulum" }).check();
    expect(await page.getByTestId("student-link").inputValue()).toContain("/lab/pendulum/");
  });

  test("the pendulum lab works: parameters, play, prediction and Measure mode", async ({ page }) => {
    const { origin } = server;
    await page.goto(`${origin}/lab/pendulum/?mode=guided`);
    const length = page.getByRole("spinbutton", { name: "Length (m)" });
    await length.fill("2");
    await length.press("Enter");
    await expect(page).toHaveURL(/lengthM=2/);
    await page.getByRole("button", { name: "Play" }).click();
    await expect
      .poll(async () => Number(await page.getByTestId("timeline").inputValue()))
      .toBeGreaterThan(0.3);

    await page.goto(`${origin}/lab/pendulum/`);
    await page.locator('input[value="double"]').check();
    await page.getByRole("button", { name: "Lock in my answer" }).click();
    await expect(page.getByTestId("your-prediction")).toBeVisible();

    await page.goto(`${origin}/lab/pendulum/?mode=measure&seed=11`);
    await expect(page.getByTestId("measure")).toBeVisible();
    await page.getByRole("spinbutton", { name: "Length L (m)" }).fill("1");
    await page.getByRole("button", { name: /^Time \d+ oscillations$/ }).click();
    await expect(page.getByTestId("last-reading")).toBeVisible();
  });
});

test.describe("a new build", () => {
  let dir: string;
  let context: BrowserContext;

  test.beforeEach(({ context: fixtureContext }) => {
    context = fixtureContext;
    dir = mkdtempSync(join(tmpdir(), "physicslab-export-"));
    cpSync(OUT, dir, { recursive: true });
    // A file that exists only in the old build.
    writeFileSync(join(dir, "_next/static/chunks/only-in-old-build.js"), "// old");
    writeWorker(dir, TEMPLATE);
  });
  test.afterEach(() => rmSync(dir, { recursive: true, force: true }));

  test("waits, takes over after every tab closes; the old cache and files are gone", async ({
    page,
  }) => {
    const server = await serve(dir);
    try {
      await page.goto(server.origin + "/");
      expect(await workerReady(page)).toBe("activated");
      // Without claim, only a page loaded after activation is controlled, and only a controlled
      // page makes a new worker wait.
      await page.reload();
      expect(await page.evaluate(() => navigator.serviceWorker.controller?.state)).toBe("activated");
      const [oldCache = ""] = await cacheNames(page);
      expect(oldCache).toMatch(/^physicslab-/);
      expect(await cachedPaths(page, oldCache)).toContain(
        "/_next/static/chunks/only-in-old-build.js",
      );

      // Deploy: one file gone, the home page changed.
      rmSync(join(dir, "_next/static/chunks/only-in-old-build.js"));
      const home = readFileSync(join(dir, "index.html"), "utf8");
      writeFileSync(join(dir, "index.html"), home.replace("</body>", "<!-- new build --></body>"));
      writeWorker(dir, TEMPLATE);

      await page.evaluate(async () => {
        await (await navigator.serviceWorker.ready).update();
      });
      // The new worker installs, fills its own cache and waits; the open page is not switched.
      await expect
        .poll(() =>
          page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.waiting?.state),
        )
        .toBe("installed");
      expect(await cacheNames(page)).toHaveLength(2);
      const stillOld = await page.evaluate(async (name) => {
        const hit = await (await caches.open(name)).match("/");
        return hit ? hit.text() : "";
      }, oldCache);
      expect(stillOld).not.toContain("new build");

      // Close every tab of the site; the next visit is served by the new worker.
      await page.close();
      const next = await context.newPage();
      await next.goto(server.origin + "/");
      await expect.poll(() => cacheNames(next), { timeout: 15_000 }).toHaveLength(1);
      const [newCache = ""] = await cacheNames(next);
      expect(newCache).not.toBe(oldCache);
      const files = await cachedPaths(next, newCache);
      expect(files).not.toContain("/_next/static/chunks/only-in-old-build.js");
      expect(files).toContain("/");

      // And it works with no network.
      await server.stop();
      await next.reload();
      await expect(next.locator("main")).toBeVisible();
      expect(await next.content()).toContain("new build");
    } finally {
      await server.stop().catch(() => {});
    }
  });
});

// The test build (out-test/) also has the pseudo-locale, so locale files can be tested offline.
const OUT_TEST = resolve(import.meta.dirname, "../out-test");

test.describe("pseudo-locale pages offline (test build)", () => {
  test.skip(!existsSync(OUT_TEST), "run `pnpm build:test` first");

  test("are in the precache of the test build only, and work offline", async ({ page }) => {
    const listed = buildPrecache(OUT_TEST).map((entry) => entry.url);
    for (const path of ["/xx-rtl/", "/xx-rtl/lab/pendulum/", "/xx-rtl/lab/projectile/", "/xx-rtl/theory/pendulum/", "/xx-rtl/offline/"]) {
      expect(listed, path).toContain(path);
    }
    const server = await serve(OUT_TEST);
    for (const path of ["/", "/xx-rtl/", "/xx-rtl/lab/pendulum/?mode=guided", "/xx-rtl/lab/projectile/?mode=guided", "/xx-rtl/theory/pendulum/"]) {
      await page.goto(server.origin + path);
      await expect(page.locator("main")).toBeVisible();
    }
    expect(await workerReady(page)).toBe("activated");
    await server.stop();

    await page.goto(`${server.origin}/xx-rtl/lab/pendulum/?mode=guided`);
    await expect(page.getByTestId("timeline")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.dir)).toBe("rtl");
    await page.goto(`${server.origin}/xx-rtl/theory/pendulum/`);
    await expect(page.locator(".katex").first()).toBeVisible();
    // A pseudo page that was never visited shows that locale's offline page.
    await page.goto(`${server.origin}/xx-rtl/never-saved/`);
    await expect(page.locator("main h1")).toBeVisible();
  });
});

test("first visit to the spring lab: what is downloaded, page and worker together", async ({
  browser,
}) => {
  const server = await serve(OUT);
  const context = await browser.newContext();
  const bodies = new Map<string, Promise<Buffer>>();
  let requests = 0;
  context.on("response", (response) => {
    requests++;
    const body = response.body();
    body.catch(() => {});
    bodies.set(response.url(), body);
  });
  try {
    const page = await context.newPage();
    await page.goto(`${server.origin}/lab/spring-mass/`);
    await expect(page.getByTestId("timeline")).toBeVisible();
    expect(await workerReady(page)).toBe("activated");
    await page.waitForLoadState("networkidle");
    const files = await Promise.all([...bodies.values()]);
    const zipped = files.reduce((sum, body) => sum + gzipSync(body, { level: 9 }).length, 0);
    console.log(
      `First visit, spring lab: ${bodies.size} files (${requests} responses), ${kb(zipped)} gzip, ` +
        `the page's own files and the worker's precache together, each file once`,
    );
    expect(zipped).toBeLessThan(500_000);
  } finally {
    await context.close();
    await server.stop();
  }
});

// ADR-015, for real: the waves lab is deferred in the export, so its worker keeps it out of the install.
test("the waves lab: not installed, cached on its first online visit, then works offline", async ({
  page,
}) => {
  const waves = buildPlan(OUT).groups.find((group) => group.id === "waves");
  const group = (waves?.entries ?? []).map((entry) => entry.url);
  expect(group).toContain("/lab/waves/");
  const server = await serve(OUT);
  try {
    await page.goto(server.origin + "/");
    expect(await workerReady(page)).toBe("activated");
    const [name = ""] = await cacheNames(page);
    expect((await cachedPaths(page, name)).filter((path) => group.includes(path))).toEqual([]);

    // The theory page fills the group too, as the lab page does.
    await page.goto(`${server.origin}/theory/waves/`);
    await expect
      .poll(async () => (await cachedPaths(page, name)).filter((p) => group.includes(p)).length, {
        timeout: 15_000,
      })
      .toBe(group.length);
    expect(group).toEqual(expect.arrayContaining(["/lab/waves/", "/theory/waves/"]));
    await server.stop();

    await page.goto(`${server.origin}/lab/waves/?mode=standing&harmonic=3`);
    await expect(page.getByTestId("results")).toContainText("Harmonic 3: frequency 1.500 Hz");
    await page.getByRole("button", { name: "Play" }).click();
    await expect(page.locator("[data-graph] canvas")).toHaveCount(1);
    // The prediction and Measure chunks and the theory page come from the device too.
    await page.getByTestId("ask").click();
    await expect(page.getByTestId("prediction")).toBeVisible();
    await page.goto(`${server.origin}/lab/waves/?v=1&mode=measure&seed=4242`);
    await expect(page.getByTestId("measure")).toBeVisible();
    await page.goto(`${server.origin}/theory/waves/`);
    await expect(page.locator(".katex").first()).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Waves on a string: the theory");
  } finally {
    await server.stop().catch(() => {});
  }
});

for (const lab of ["waves", "ripple", "circuit"]) test(`first visit to the ${lab} lab: what is downloaded, page and worker together`, async ({
  browser,
}) => {
  const server = await serve(OUT);
  const context = await browser.newContext();
  const bodies = new Map<string, Promise<Buffer>>();
  context.on("response", (response) => {
    const body = response.body();
    body.catch(() => {});
    bodies.set(response.url(), body);
  });
  try {
    const page = await context.newPage();
    await page.goto(`${server.origin}/lab/${lab}/`);
    // The circuit lab has no time, so no timeline: its diagram shows that it has loaded.
    await expect(page.getByTestId("timeline").or(page.locator("main svg[role=img]"))).toBeVisible();
    expect(await workerReady(page)).toBe("activated");
    await page.waitForLoadState("networkidle");
    const files = await Promise.all([...bodies.values()]);
    const zipped = files.reduce((sum, body) => sum + gzipSync(body, { level: 9 }).length, 0);
    console.log(`First visit, ${lab} lab: ${bodies.size} files, ${kb(zipped)} gzip, page and worker together`);
    // The install is under 500 KB (ADR-010) and the deferred group is under 150 KB (ADR-015); a first
    // visit to a deferred lab is both.
    expect(zipped).toBeLessThan(500_000 + 150_000);
  } finally {
    await context.close();
    await server.stop();
  }
});

test("the ripple tank: not installed, cached on its first online visit, then works offline", async ({
  page,
}) => {
  const ripple = buildPlan(OUT).groups.find((group) => group.id === "ripple");
  const group = (ripple?.entries ?? []).map((entry) => entry.url);
  expect(group).toContain("/lab/ripple/");
  const server = await serve(OUT);
  try {
    await page.goto(server.origin + "/");
    expect(await workerReady(page)).toBe("activated");
    const [name = ""] = await cacheNames(page);
    expect((await cachedPaths(page, name)).filter((path) => group.includes(path))).toEqual([]);

    await page.goto(`${server.origin}/lab/ripple/`);
    await expect
      .poll(async () => (await cachedPaths(page, name)).filter((p) => group.includes(p)).length, {
        timeout: 15_000,
      })
      .toBe(group.length);
    expect(group).toEqual(expect.arrayContaining(["/lab/ripple/", "/theory/ripple/"]));
    await server.stop();

    await page.goto(`${server.origin}/lab/ripple/?mode=pattern&wavelengthCm=4`);
    await expect(page.getByTestId("results")).toContainText("Nodal lines in the tank: 4");
    await page.getByRole("button", { name: "Play" }).click();
    await expect(page.locator("[data-graph] canvas")).toHaveCount(1);
    // The prediction and Measure chunks and the theory page come from the device too.
    await page.getByTestId("ask").click();
    await expect(page.getByTestId("prediction")).toBeVisible();
    await page.goto(`${server.origin}/lab/ripple/?v=1&mode=measure&seed=4242`);
    await expect(page.getByTestId("measure")).toBeVisible();
    await page.goto(`${server.origin}/theory/ripple/`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ripple tank interference: the theory");
  } finally {
    await server.stop().catch(() => {});
  }
});

test("the circuit lab: not installed, cached on its first online visit, then works offline", async ({ page }) => {
  const circuit = buildPlan(OUT).groups.find((group) => group.id === "circuit");
  const group = (circuit?.entries ?? []).map((entry) => entry.url);
  expect(group).toEqual(expect.arrayContaining(["/lab/circuit/", "/theory/circuit/"]));
  const server = await serve(OUT);
  try {
    await page.goto(server.origin + "/");
    expect(await workerReady(page)).toBe("activated");
    const [name = ""] = await cacheNames(page);
    expect((await cachedPaths(page, name)).filter((path) => group.includes(path))).toEqual([]);

    await page.goto(`${server.origin}/lab/circuit/`);
    await expect
      .poll(async () => (await cachedPaths(page, name)).filter((p) => group.includes(p)).length, {
        timeout: 15_000,
      })
      .toBe(group.length);
    await server.stop();

    await page.goto(`${server.origin}/lab/circuit/?mode=parallel&sourceVoltageV=12`);
    await expect(page.getByTestId("results")).toContainText("0.600 A and 0.400 A");
    // On a phone the graph is behind a tab.
    const graphTab = page.getByRole("tab", { name: "Graph" });
    if (await graphTab.count()) await graphTab.click();
    await expect(page.locator("[data-graph] canvas")).toHaveCount(1);

    // The lazy chunks and the theory page belong to the group too.
    await page.goto(`${server.origin}/lab/circuit/`);
    await page.getByRole("button", { name: "Start a prediction" }).click();
    await expect(page.getByTestId("prediction")).toBeVisible();
    await page.goto(`${server.origin}/lab/circuit/?v=1&mode=measure&seed=4242`);
    await expect(page.getByTestId("measure")).toBeVisible();
    await page.goto(`${server.origin}/theory/circuit/`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ohm's law and simple circuits: the theory");
  } finally {
    await server.stop().catch(() => {});
  }
});

// ADR-018: a first-ever visit is requested before there is a worker to see it, so the install looks for open pages.
for (const path of ["/lab/waves/", "/theory/ripple/", "/lab/circuit/"]) {
  test(`a first-ever visit straight to ${path} saves its group and no other`, async ({ page }) => {
    const { groups } = buildPlan(OUT);
    const server = await serve(OUT);
    try {
      await page.goto(server.origin + path);
      expect(await workerReady(page)).toBe("activated");
      const [name = ""] = await cacheNames(page);
      const saved = await cachedPaths(page, name);
      for (const group of groups) {
        const own = group.entries.map((entry) => entry.url);
        const expected = group.pageUrls.includes(path) ? own.length : 0;
        expect(own.filter((url) => saved.includes(url)), group.id).toHaveLength(expected);
      }
      await server.stop();
      await page.reload();
      await expect(page.locator("main h1")).toBeVisible();
      await expect(page.getByRole("heading", { name: "You are offline" })).toHaveCount(0);
    } finally {
      await server.stop().catch(() => {});
    }
  });
}

test("a group file that fails does not fail a first install", async ({ page }) => {
  const dir = mkdtempSync(join(tmpdir(), "physicslab-group-"));
  cpSync(OUT, dir, { recursive: true });
  const group = (buildPlan(dir).groups.find(({ id }) => id === "waves")?.entries ?? []).map((entry) => entry.url);
  // Listed by the worker, missing on the host.
  rmSync(join(dir, fileOf("/theory/waves/")));
  const server = await serve(dir);
  try {
    await page.goto(`${server.origin}/lab/waves/`);
    expect(await workerReady(page)).toBe("activated");
    const [name = ""] = await cacheNames(page);
    const saved = await cachedPaths(page, name);
    expect(saved).toContain("/lab/pendulum/");
    expect(group.filter((url) => !saved.includes(url))).toEqual(["/theory/waves/"]);
  } finally {
    await server.stop();
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a group file that never arrives does not hold up a first install", async ({ page }) => {
  const dir = mkdtempSync(join(tmpdir(), "physicslab-hang-"));
  cpSync(OUT, dir, { recursive: true });
  // The real limit is 20 s; the test shortens it, and checks that there was one to shorten.
  const quick = TEMPLATE.replace("const GROUP_WAIT_MS = 20000;", "const GROUP_WAIT_MS = 1000;");
  expect(quick).not.toBe(TEMPLATE);
  writeWorker(dir, quick);
  const server = await serve(dir, 0, ["/theory/waves/"]);
  try {
    await page.goto(`${server.origin}/lab/waves/`);
    expect(await workerReady(page)).toBe("activated");
    const [name = ""] = await cacheNames(page);
    const saved = await cachedPaths(page, name);
    expect(saved).toEqual(expect.arrayContaining(["/lab/pendulum/", "/lab/waves/"]));
    expect(saved).not.toContain("/theory/waves/");
  } finally {
    await server.stop();
    rmSync(dir, { recursive: true, force: true });
  }
});

test("an update keeps the groups the student had, and adds no other", async ({ page, context }) => {
  const dir = mkdtempSync(join(tmpdir(), "physicslab-update-"));
  cpSync(OUT, dir, { recursive: true });
  const server = await serve(dir);
  try {
    await page.goto(`${server.origin}/lab/waves/`);
    expect(await workerReady(page)).toBe("activated");
    // The update happens while the student is on another page, so only the old cache knows about waves.
    await page.goto(server.origin + "/");
    const home = readFileSync(join(dir, "index.html"), "utf8");
    writeFileSync(join(dir, "index.html"), home.replace("</body>", "<!-- new build --></body>"));
    writeWorker(dir, TEMPLATE);
    await page.evaluate(async () => {
      await (await navigator.serviceWorker.ready).update();
    });
    await expect
      .poll(() => page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.waiting?.state), {
        timeout: 15_000,
      })
      .toBe("installed");
    await page.close();
    const next = await context.newPage();
    await next.goto(server.origin + "/");
    await expect.poll(() => cacheNames(next), { timeout: 15_000 }).toHaveLength(1);
    const [name = ""] = await cacheNames(next);
    const saved = await cachedPaths(next, name);
    for (const { id, entries } of buildPlan(dir).groups) {
      expect(entries.filter(({ url }) => saved.includes(url)), id).toHaveLength(id === "waves" ? entries.length : 0);
    }
    await server.stop();
    await next.goto(`${server.origin}/lab/waves/?mode=standing&harmonic=3`);
    await expect(next.getByTestId("results")).toContainText("Harmonic 3: frequency 1.500 Hz");
  } finally {
    await server.stop().catch(() => {});
    rmSync(dir, { recursive: true, force: true });
  }
});

// ADR-018. The pseudo-locale stands in for Urdu, with the pages Urdu will have (no deferred lab).
test("a deferred language: out of the install, saved whole on a first-ever visit, with its own offline page", async ({
  page,
}) => {
  test.skip(!existsSync(OUT_TEST), "run `pnpm build:test` first");
  const dir = mkdtempSync(join(tmpdir(), "physicslab-locale-"));
  cpSync(OUT_TEST, dir, { recursive: true });
  for (const lab of ["spring-mass", "waves", "ripple", "circuit"]) {
    for (const kind of ["lab", "theory"]) rmSync(join(dir, "xx-rtl", kind, lab), { recursive: true });
  }
  const labs = [...DEFERRED_LABS, deferredLocale("xx-rtl", "\u00e1\u00e1")];
  writeWorker(dir, TEMPLATE, labs);
  const { core, groups } = buildPlan(dir, labs);
  const group = (groups.find(({ id }) => id === "locale-xx-rtl")?.entries ?? []).map((entry) => entry.url);
  expect(core.filter(({ url }) => url.startsWith("/xx-rtl/"))).toEqual([]);
  // The catalog is in the group although the English labs' code names it.
  expect(group.filter((url) => url.endsWith(".js"))).toHaveLength(1);
  const server = await serve(dir);
  try {
    await page.goto(`${server.origin}/xx-rtl/lab/pendulum/?mode=guided`);
    expect(await workerReady(page)).toBe("activated");
    const [name = ""] = await cacheNames(page);
    const saved = await cachedPaths(page, name);
    expect(group.filter((url) => !saved.includes(url))).toEqual([]);
    await server.stop();
    await page.goto(`${server.origin}/xx-rtl/lab/projectile/?mode=guided`);
    await expect(page.getByTestId("timeline")).toBeVisible();
    await page.goto(`${server.origin}/xx-rtl/never-saved/`);
    expect(await page.evaluate(() => document.documentElement.dir)).toBe("rtl");
    await page.goto(`${server.origin}/lab/waves/`);
    await expect(page.getByRole("heading", { name: "You are offline" })).toBeVisible();
  } finally {
    await server.stop().catch(() => {});
    rmSync(dir, { recursive: true, force: true });
  }
});

// ADR-015. The spring lab stands in for a deferred lab, in a copy of the export with a worker that
// keeps it out of the install (the real export defers nothing yet).
test.describe("a deferred lab", () => {
  const STAND_IN: DeferredLab[] = [
    { id: "spring", pages: [/^lab\/spring-mass\//, /^theory\/spring-mass\//] },
  ];
  let dir: string;
  let group: string[];

  test.beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "physicslab-deferred-"));
    cpSync(OUT, dir, { recursive: true });
    writeWorker(dir, TEMPLATE, STAND_IN);
    group = (buildPlan(dir, STAND_IN).groups[0]?.entries ?? []).map((entry) => entry.url);
  });
  test.afterEach(() => rmSync(dir, { recursive: true, force: true }));

  test("is not installed, is cached on its first online visit, and then works offline", async ({
    page,
  }) => {
    // The lab's own build files are among the group, and the shared ones are not.
    expect(group).toEqual(expect.arrayContaining(["/lab/spring-mass/", "/theory/spring-mass/"]));
    expect(group.filter((url) => url.startsWith("/_next/static/chunks/")).length).toBeGreaterThan(2);
    expect(group).not.toContain("/lab/pendulum/");
    const server = await serve(dir);
    try {
      await page.goto(server.origin + "/");
      expect(await workerReady(page)).toBe("activated");
      const [name = ""] = await cacheNames(page);
      const installed = await cachedPaths(page, name);
      expect(installed).toContain("/lab/pendulum/");
      expect(installed.filter((path) => group.includes(path))).toEqual([]);

      // A visit to the theory page fills the whole lab, the lab page and its lazy chunks too.
      await page.goto(`${server.origin}/theory/spring-mass/`);
      await expect
        .poll(async () => (await cachedPaths(page, name)).filter((p) => group.includes(p)).length, {
          timeout: 15_000,
        })
        .toBe(group.length);
      await server.stop();

      await page.goto(`${server.origin}/lab/spring-mass/?mode=guided&massKg=2`);
      await expect(page.getByTestId("results")).toContainText("Period 1.987 s");
      await page.getByRole("button", { name: "Start a prediction" }).click();
      await expect(page.getByTestId("prediction")).toBeVisible();
      await page.goto(`${server.origin}/lab/spring-mass/?v=1&mode=measure&seed=4242`);
      await expect(page.getByTestId("measure")).toBeVisible();
      await page.goto(`${server.origin}/theory/spring-mass/`);
      await expect(page.locator(".katex").first()).toBeVisible();
    } finally {
      await server.stop().catch(() => {});
    }
  });

  test("a lab that was never visited shows the offline page", async ({ page }) => {
    const server = await serve(dir);
    try {
      await page.goto(server.origin + "/");
      expect(await workerReady(page)).toBe("activated");
      await server.stop();
      await page.goto(`${server.origin}/lab/spring-mass/`);
      await expect(page.getByRole("heading", { name: "You are offline" })).toBeVisible();
      await page.goto(`${server.origin}/lab/pendulum/?mode=free`);
      await expect(page.getByTestId("timeline")).toBeVisible();
    } finally {
      await server.stop().catch(() => {});
    }
  });

  test("a failed file leaves the rest to the next visit", async ({ page }) => {
    // Not a file the page itself asks for: that one's 404 would be a console error, which fails any test.
    const html = readFileSync(join(dir, "lab/spring-mass/index.html"), "utf8");
    const chunks = group.filter((url) => url.startsWith("/_next/static/chunks/"));
    const missing = chunks.find((url) => !html.includes(url)) ?? "";
    expect(missing).not.toBe("");
    const server = await serve(dir);
    try {
      await page.goto(server.origin + "/");
      expect(await workerReady(page)).toBe("activated");
      const [name = ""] = await cacheNames(page);
      // One of the lab's files goes missing from the host for a moment.
      const hidden = join(dir, missing);
      const body = readFileSync(hidden);
      rmSync(hidden);
      await page.goto(`${server.origin}/lab/spring-mass/`);
      await expect
        .poll(async () => (await cachedPaths(page, name)).filter((p) => group.includes(p)).length, {
          timeout: 15_000,
        })
        .toBe(group.length - 1);
      writeFileSync(hidden, body);
      await page.goto(`${server.origin}/lab/spring-mass/`);
      await expect
        .poll(async () => (await cachedPaths(page, name)).filter((p) => group.includes(p)).length, {
          timeout: 15_000,
        })
        .toBe(group.length);
    } finally {
      await server.stop().catch(() => {});
    }
  });
});
