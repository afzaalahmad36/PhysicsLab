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

export function buildPrecache(outDir: string): PrecacheEntry[] {
  return walk(outDir)
    .map((path) => relative(outDir, path).split(sep).join("/"))
    .filter((rel) => !EXCLUDED.some((pattern) => pattern.test(rel)))
    .map((rel) => ({
      url: urlFor(rel),
      hash: createHash("sha256").update(readFileSync(join(outDir, rel))).digest("hex").slice(0, 16),
    }))
    .sort((a, b) => (a.url < b.url ? -1 : 1));
}

/** Changes whenever any listed file's content, or the list itself, changes. */
export const versionOf = (entries: readonly PrecacheEntry[]): string =>
  createHash("sha256")
    .update(entries.map((entry) => `${entry.url} ${entry.hash}`).join("\n"))
    .digest("hex")
    .slice(0, 12);

/** The worker source with its version and file list filled in. */
export function workerSource(template: string, entries: readonly PrecacheEntry[]): string {
  return template
    .replace("__VERSION__", versionOf(entries))
    .replace(
      "/*FILES*/ {}",
      JSON.stringify(Object.fromEntries(entries.map((entry) => [entry.url, entry.hash]))),
    );
}

/** Writes sw.js into an export folder; returns what it listed. */
export function writeWorker(outDir: string, template: string): PrecacheEntry[] {
  const entries = buildPrecache(outDir);
  writeFileSync(join(outDir, "sw.js"), workerSource(template, entries));
  return entries;
}

if (import.meta.main) {
  const out = outDir();
  const template = readFileSync(join(import.meta.dirname, "sw-template.js"), "utf8");
  const entries = writeWorker(out, template);
  console.log(`precache: ${entries.length} files, version ${versionOf(entries)}`);
}
