// Deferred labs (ADR-015): which files a lab owns, and what the worker is told.
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { buildPlan, deferredLocale, versionOf, workerSource, type DeferredLab } from "../scripts/precache";

const template = readFileSync(resolve(import.meta.dirname, "../scripts/sw-template.js"), "utf8");
const chunk = (name: string) => `/_next/static/chunks/${name}.js`;

const FILES: Record<string, string> = {
  "index.html": `<script src="${chunk("main")}"></script>`,
  "lab/pendulum/index.html": `<script src="${chunk("main")}"></script><script src="${chunk("shared")}"></script>`,
  "lab/waves/index.html": `<script src="${chunk("main")}"></script><script src="${chunk("shared")}"></script><script src="${chunk("wave-lab")}"></script>`,
  "theory/waves/index.html": `<script src="${chunk("main")}"></script>`,
  "offline/index.html": "offline",
  "_next/static/chunks/main.js": "main",
  // Loaded by a lab chunk with a dynamic import: only the chunk's text names it.
  "_next/static/chunks/wave-lab.js": `import("static/chunks/wave-lazy.js"); load("static/chunks/shared.js")`,
  "_next/static/chunks/wave-lazy.js": "lazy",
  "_next/static/chunks/shared.js": "shared",
  "_next/static/chunks/sound-lab.js": "sound",
  "katex/katex.css": "katex",
  "sw.js": "old worker",
};

function fakeExport(files = FILES): string {
  const out = mkdtempSync(join(tmpdir(), "deferred-"));
  for (const [rel, body] of Object.entries(files)) {
    mkdirSync(dirname(join(out, rel)), { recursive: true });
    writeFileSync(join(out, rel), body);
  }
  return out;
}

/** A second lab that uses the waves lab's chunk. */
const WITH_SOUND = {
  ...FILES,
  "lab/sound/index.html": `<script src="${chunk("main")}"></script><script src="${chunk("wave-lab")}"></script><script src="${chunk("sound-lab")}"></script>`,
};

const WAVES: DeferredLab = { id: "waves", pages: [/^lab\/waves\//, /^theory\/waves\//] };
const urls = (entries: { url: string }[]) => entries.map((entry) => entry.url);

/** An export with a second language: its catalog is named by the English lab's code, as LocaleGate does. */
const WITH_LOCALE = {
  ...FILES,
  "_next/static/chunks/shared.js": `import("static/chunks/catalog.js")`,
  "_next/static/chunks/catalog.js": `"catalog-of-zz"; load("static/media/font.woff2")`,
  "_next/static/media/font.woff2": "font",
  "zz/index.html": `<script src="${chunk("main")}"></script>`,
  "zz/lab/pendulum/index.html": `<script src="${chunk("main")}"></script><script src="${chunk("shared")}"></script>`,
  "zz/offline/index.html": "offline zz",
};

describe("a deferred language (ADR-018)", () => {
  const zz = deferredLocale("zz", "catalog-of-zz");

  it("owns its pages and its catalog, and what only the catalog loads, though English code names it", () => {
    const { core, groups } = buildPlan(fakeExport(WITH_LOCALE), [WAVES, zz]);
    const [waves, language] = groups;
    expect(urls(language?.entries ?? [])).toEqual([
      chunk("catalog"),
      "/_next/static/media/font.woff2",
      "/zz/",
      "/zz/lab/pendulum/",
      "/zz/offline/",
    ]);
    // The shared code stays in the install, and the waves lab keeps its own files.
    expect(urls(core)).toEqual(urls(buildPlan(fakeExport(), [WAVES]).core));
    expect(urls(waves?.entries ?? [])).toContain(chunk("wave-lab"));
  });

  it("tells the worker the language's path and offline page", () => {
    const { core, groups } = buildPlan(fakeExport(WITH_LOCALE), [zz]);
    expect(workerSource(template, core, groups)).toContain('"root":"/zz/","offline":"/zz/offline/"');
  });

  it("stops the build when the catalog cannot be found, so it cannot slip into the install", () => {
    expect(() => buildPlan(fakeExport(WITH_LOCALE), [deferredLocale("zz", "no such text")])).toThrow(/catalog marker/);
  });
});

describe("deferred labs", () => {
  it("defers nothing when no lab is named", () => {
    const { core, groups } = buildPlan(fakeExport(), []);
    expect(groups).toEqual([]);
    expect(urls(core)).toContain("/lab/waves/");
    expect(urls(core)).toContain(chunk("wave-lab"));
  });

  it("gives a lab its pages and the files only they load, lazy ones included", () => {
    const { core, groups } = buildPlan(fakeExport(), [WAVES]);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.pageUrls).toEqual(["/lab/waves/", "/theory/waves/"]);
    expect(urls(groups[0]?.entries ?? [])).toEqual([
      chunk("wave-lab"),
      chunk("wave-lazy"),
      "/lab/waves/",
      "/theory/waves/",
    ]);
    // What an installed page also uses, and everything else, stays in the install.
    expect(urls(core)).toEqual([
      "/",
      chunk("main"),
      chunk("shared"),
      chunk("sound-lab"),
      "/katex/katex.css",
      "/lab/pendulum/",
      "/offline/",
    ]);
  });

  it("keeps a file two deferred labs use out of both, since neither owns it alone", () => {
    const sound: DeferredLab = { id: "sound", pages: [/^lab\/sound\//] };
    const { core, groups } = buildPlan(fakeExport(WITH_SOUND), [WAVES, sound]);
    expect(urls(core)).toContain(chunk("wave-lab"));
    expect(urls(groups[0]?.entries ?? [])).toEqual(["/lab/waves/", "/theory/waves/"]);
    expect(urls(groups[1]?.entries ?? [])).toEqual([chunk("sound-lab"), "/lab/sound/"]);
  });

  it("tells the worker the groups, and changes the version when a lab file changes", () => {
    const out = fakeExport();
    const { core, groups } = buildPlan(out, [WAVES]);
    const source = workerSource(template, core, groups);
    expect(source).not.toContain("/*GROUPS*/ []");
    expect(source).toContain('"id":"waves"');
    expect(source).toContain('"pages":["/lab/waves/","/theory/waves/"]');
    expect(source).toContain(`"${chunk("wave-lazy")}"`);
    // The install list does not name them.
    const installed = source.slice(source.indexOf("const MANIFEST"), source.indexOf("const FILES"));
    expect(installed).not.toContain("wave-lazy");

    const changed = buildPlan(fakeExport({ ...FILES, "_next/static/chunks/wave-lazy.js": "lazy 2" }), [WAVES]);
    expect(versionOf(changed.core, changed.groups)).not.toBe(versionOf(core, groups));
    // Without groups the worker is as before.
    expect(workerSource(template, core)).toContain("const GROUPS = [];");
  });
});
