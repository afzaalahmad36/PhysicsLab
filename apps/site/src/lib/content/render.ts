// Markdown with maths to HTML, at build time only. KaTeX never reaches the browser as JavaScript.
import type { Element, Root } from "hast";
import rehypeKatex from "rehype-katex";
import rehypeStringify from "rehype-stringify";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { parse as parseYaml } from "yaml";
import * as z from "zod/mini";
import { hasRtlText, isolateLtr } from "../i18n/isolate";

const text = z.string().check(z.minLength(1));

const frontmatterSchema = z.object({
  title: text,
  author: text,
  reviewer: text,
  lastReviewed: text,
  reviewStatus: text,
  syllabus: z.array(text),
  references: z.array(text),
});

export type Frontmatter = z.output<typeof frontmatterSchema>;

/** Replaces `{{name}}`. A placeholder without a value is an error, never left in the page. */
export function fillPlaceholders(source: string, values: Record<string, string>): string {
  return source.replace(/\{\{([A-Za-z]+)\}\}/g, (_match, name: string) => {
    const value = values[name];
    if (value === undefined) throw new Error(`No value for placeholder {{${name}}}`);
    return value;
  });
}

/** Maths reads left to right in any language, and wide formulas must be scrollable by keyboard. */
function accessibleMath() {
  const visit = (node: Root | Element): void => {
    for (const child of node.children) {
      if (child.type !== "element") continue;
      const classes = child.properties.className;
      if (Array.isArray(classes)) {
        if (classes.includes("katex") || classes.includes("katex-display")) {
          child.properties.dir = "ltr";
        }
        if (classes.includes("katex-display")) child.properties.tabIndex = 0;
      }
      visit(child);
    }
  };
  return visit;
}

/** In a right-to-left text, keeps "25 m/s" in order. Formulas are left to right already, and are skipped. */
function isolateQuantities() {
  const visit = (node: Root | Element): void => {
    for (const child of node.children) {
      if (child.type === "text") child.value = isolateLtr(child.value);
      else if (child.type === "element" && child.properties.dir !== "ltr") visit(child);
    }
  };
  return visit;
}

/** One entry of a page's "On this page" list: a section's id and its heading as plain text. */
export interface TocEntry {
  id: string;
  title: string;
}

/** The text of a heading. A formula's MathML copy is skipped, so its words are not said twice. */
function textOf(node: Element | Root["children"][number]): string {
  if (node.type === "text") return node.value;
  if (node.type !== "element") return "";
  const classes = node.properties.className;
  if (Array.isArray(classes) && classes.includes("katex-mathml")) return "";
  return node.children.map(textOf).join("");
}

/**
 * Wraps each `##` section in a <section>, so a page can style them. By convention (docs/PHASE_5C_SUMMARY.md)
 * the second section lists the assumptions and the last one the misconceptions: they get a data-kind that
 * the stylesheet turns into a callout. The text and its order do not change. Each section gets an id that
 * does not depend on the language (s1, s2, ...), and its heading goes into `toc` for the page's list.
 */
const sections = (toc: TocEntry[]) => () => {
  return (tree: Root) => {
    const out: Root["children"] = [];
    let current: Element | null = null;
    for (const node of tree.children) {
      if (node.type === "element" && node.tagName === "h2") {
        current = { type: "element", tagName: "section", properties: {}, children: [] };
        out.push(current);
      }
      (current ? current.children : out).push(node);
    }
    const groups = out.filter((node): node is Element => node.type === "element" && node.tagName === "section");
    const kinds = new Map<Element | undefined, string>([
      [groups[1], "assumptions"],
      [groups[groups.length - 1], "misconceptions"],
    ]);
    groups.forEach((group, index) => {
      const kind = kinds.get(group);
      if (kind) group.properties["dataKind"] = kind;
      const id = `s${index + 1}`;
      group.properties["id"] = id;
      const heading = group.children.find((node) => node.type === "element" && node.tagName === "h2");
      if (heading) toc.push({ id, title: textOf(heading).trim() });
    });
    tree.children = out;
  };
};

export async function renderMarkdown(source: string, values: Record<string, string> = {}) {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source.replace(/\r\n/g, "\n"));
  if (!match) throw new Error("Content must start with YAML frontmatter");
  const [, yaml = "", body = ""] = match;

  const toc: TocEntry[] = [];
  const file = await unified()
    .use(remarkParse)
    .use(remarkMath)
    .use(remarkRehype)
    .use(rehypeKatex)
    .use(accessibleMath)
    .use(hasRtlText(body) ? [isolateQuantities] : [])
    .use(sections(toc))
    .use(rehypeStringify)
    .process(fillPlaceholders(body, values));

  // rehype-katex reports a broken formula as a message; the build must fail instead.
  if (file.messages.length > 0) {
    throw new Error(`Content errors: ${file.messages.map(String).join("; ")}`);
  }
  return {
    frontmatter: frontmatterSchema.parse(parseYaml(yaml)),
    html: String(file),
    toc,
  };
}
