// Last step of `pnpm build`: once SITE_URL is a real address, no "TODO-owner" or "TODO-verify" marker may be left in
// what ships (the export and the community files). While SITE_URL is still the placeholder, the build
// is not a launch and the check is skipped. docs/LAUNCH.md.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { SITE_URL } from "../src/lib/site.ts";
import { outDir } from "./out-dir.ts";

/** The text that marks something only the owner can supply. */
export const PLACEHOLDER = "TODO-owner";
/** The marker of a syllabus code nobody has checked (content/syllabus.ts); it must not ship either. */
export const UNVERIFIED = "TODO-verify";
const MARKERS = [PLACEHOLDER, UNVERIFIED] as const;

/** Files outside the export that a launch also publishes, relative to the repository root. */
export const LAUNCH_FILES = ["SECURITY.md", "CODE_OF_CONDUCT.md", ".github/ISSUE_TEMPLATE/config.yml"] as const;

/** The `.invalid` top-level domain never resolves: it is how the site address says "not decided". */
export const isPlaceholderSite = (siteUrl: string): boolean =>
  new URL(siteUrl).hostname.endsWith(".invalid");

function walk(dir: string, found: string[] = []): string[] {
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, found);
    else found.push(path);
  }
  return found;
}

/** Paths (relative to `root`) of the files under `exportDir`, and of the listed launch files, that hold the placeholder. */
export function findPlaceholders(exportDir: string, root: string, launchFiles: readonly string[] = LAUNCH_FILES): string[] {
  // Next's route data (`__next*`, `index.txt`) repeats what the page says and is not shown to anyone.
  const shown = (path: string) =>
    !/(^|\/)__next[^/]*(\/|$)|(^|\/)index\.txt$/.test(relative(exportDir, path).split(sep).join("/"));
  const paths = [...walk(exportDir).filter(shown), ...launchFiles.map((file) => join(root, file)).filter(existsSync)];
  return paths
    .filter((path) => {
      const bytes = readFileSync(path);
      return MARKERS.some((marker) => bytes.includes(marker));
    })
    .map((path) => relative(root, path).split(sep).join("/"));
}

export type PlaceholderCheck = { skipped: true } | { skipped: false; found: string[] };

export function checkPlaceholders(siteUrl: string, exportDir: string, root: string): PlaceholderCheck {
  if (isPlaceholderSite(siteUrl)) return { skipped: true };
  return { skipped: false, found: findPlaceholders(exportDir, root) };
}

if (import.meta.main) {
  const root = resolve(import.meta.dirname, "../../..");
  const result = checkPlaceholders(SITE_URL, outDir(), root);
  if (result.skipped) {
    console.log(`placeholders: SITE_URL is still the placeholder, so this is not a launch build; not checked`);
  } else if (result.found.length > 0) {
    console.error(`placeholders: "${MARKERS.join('" or "')}" is still in ${result.found.length} file(s) and SITE_URL is ${SITE_URL}:`);
    for (const file of result.found) console.error(`  ${file}`);
    console.error("Fill them in (docs/LAUNCH.md) before this build is deployed.");
    process.exit(1);
  } else {
    console.log(`placeholders: none left (SITE_URL ${SITE_URL})`);
  }
}
