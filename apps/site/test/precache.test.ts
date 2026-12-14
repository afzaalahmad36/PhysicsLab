import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { buildPlan, buildPrecache, versionOf, workerSource, writeWorker } from "../scripts/precache";
import { SW_REGISTER_SCRIPT } from "../src/lib/sw-register";

const template = readFileSync(resolve(import.meta.dirname, "../scripts/sw-template.js"), "utf8");

const FILES: Record<string, string> = {
  "index.html": "home",
  "lab/pendulum/index.html": "pendulum",
  "offline/index.html": "offline",
  "_next/static/chunks/main.abc.js": "main",
  "_next/static/chunks/lazy-measure.def.js": "lazy",
  "_next/static/css/app.css": "css",
  "katex/katex.css": "katex",
  "katex/fonts/KaTeX_Main-Regular.woff2": "font",
  "icons/icon-192.png": "png",
  "manifest.webmanifest": "{}",
  // Not precached:
  "sw.js": "old worker",
  "_headers": "/*",
  "robots.txt": "r",
  "sitemap.xml": "s",
  "index.txt": "rsc",
  "__next._tree.txt": "rsc",
  "lab/pendulum/__next._full.txt": "rsc",
  "__next.!KGVuKQ/lab/pendulum/__PAGE__.txt": "rsc",
  "lab/pendulum/__next.!KGVuKQ/lab/pendulum/__PAGE__.txt": "rsc",
  "404.html": "nf",
  "404/index.html": "nf",
  "_not-found/index.html": "nf",
  "embed/pendulum/index.html": "embed",
  "embed/pendulum/__next._full.txt": "rsc",
};

function fakeExport(files = FILES): string {
  const out = mkdtempSync(join(tmpdir(), "precache-"));
  for (const [rel, body] of Object.entries(files)) {
    mkdirSync(dirname(join(out, rel)), { recursive: true });
    writeFileSync(join(out, rel), body);
  }
  return out;
}

const urls = (out: string) => buildPrecache(out).map((entry) => entry.url);

describe("precache manifest", () => {
  it("lists every page, chunk (lazy ones too), stylesheet, font, icon and the manifest", () => {
    expect(urls(fakeExport())).toEqual([
      "/",
      "/_next/static/chunks/lazy-measure.def.js",
      "/_next/static/chunks/main.abc.js",
      "/_next/static/css/app.css",
      "/icons/icon-192.png",
      "/katex/fonts/KaTeX_Main-Regular.woff2",
      "/katex/katex.css",
      "/lab/pendulum/",
      "/manifest.webmanifest",
      "/offline/",
    ]);
  });

  it("leaves out the worker, server files, route data and error pages", () => {
    const listed = urls(fakeExport()).join("\n");
    for (const left of ["sw.js", "_headers", "robots", "sitemap", "__next", "index.txt", "404", "not-found", "embed"]) {
      expect(listed, left).not.toContain(left);
    }
  });

  it("changes a file's hash and the version when its content changes", () => {
    const before = buildPrecache(fakeExport());
    const after = buildPrecache(fakeExport({ ...FILES, "_next/static/chunks/lazy-measure.def.js": "lazy 2" }));
    const hashOf = (entries: typeof before, url: string) => entries.find((e) => e.url === url)?.hash;
    expect(hashOf(after, "/_next/static/chunks/lazy-measure.def.js")).not.toBe(
      hashOf(before, "/_next/static/chunks/lazy-measure.def.js"),
    );
    expect(hashOf(after, "/")).toBe(hashOf(before, "/"));
    expect(versionOf(after)).not.toBe(versionOf(before));
  });

  it("keeps the version when nothing changed, and changes it when a file is added", () => {
    expect(versionOf(buildPrecache(fakeExport()))).toBe(versionOf(buildPrecache(fakeExport())));
    expect(versionOf(buildPrecache(fakeExport({ ...FILES, "extra.js": "x" })))).not.toBe(
      versionOf(buildPrecache(fakeExport())),
    );
  });

  it("writes a worker that holds the version and the list, and ignores its own previous copy", () => {
    const out = fakeExport();
    const entries = writeWorker(out, template);
    const first = readFileSync(join(out, "sw.js"), "utf8");
    expect(first).toContain(versionOf(entries));
    expect(first).toContain('"/lab/pendulum/"');
    expect(first).not.toContain("/*FILES*/");
    writeWorker(out, template);
    expect(readFileSync(join(out, "sw.js"), "utf8")).toBe(first);
    expect(workerSource(template, entries, buildPlan(out).groups)).toBe(first);
  });
});

describe("the worker and its registration", () => {
  it("never skips waiting or claims clients on its own", () => {
    expect(template).not.toMatch(/skipWaiting|clients\.claim/);
  });

  it("keeps the registration snippet under 1 KB gzip (ADR-009)", () => {
    expect(gzipSync(Buffer.from(SW_REGISTER_SCRIPT), { level: 9 }).length).toBeLessThan(1000);
  });

  it("registers /sw.js with root scope, once, and swallows errors", () => {
    expect(SW_REGISTER_SCRIPT).toContain('register("/sw.js",{scope:"/"})');
    expect(SW_REGISTER_SCRIPT).toContain(".catch(");
    expect(SW_REGISTER_SCRIPT.match(/console\./g)).toHaveLength(1);
  });
});
