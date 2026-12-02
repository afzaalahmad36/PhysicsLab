// Reads a theory page's Markdown for a locale. Content is mirrored per locale under src/content/<locale>/
// (PLAN §8). A locale with no file for a page shows the English text, in that locale's layout.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Locale } from "../locale";
import { renderMarkdown } from "./render";

export async function loadTheory(
  locale: Locale,
  name: string,
  values: Record<string, string>,
) {
  const read = (folder: string) =>
    readFile(join(process.cwd(), "src/content", folder, "theory", `${name}.md`), "utf8");
  // i18n:TRANSLATOR: a translated page is src/content/<locale>/theory/<name>.md, same formulas and ids.
  const source = await read(locale).catch(() => read("en"));
  return renderMarkdown(source, values);
}
