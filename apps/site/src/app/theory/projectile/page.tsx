// Static theory page. A server component only, so it ships no JavaScript of its own.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Metadata } from "next";
import { workedExampleValues } from "../../../experiments/projectile/worked-example";
import { renderMarkdown } from "../../../lib/content/render";
import { TheoryPage } from "../../../lib/content/TheoryPage";
import { t } from "../../../lib/i18n";
import { theoryT } from "../../../lib/i18n/theory";

const loadPage = async () =>
  renderMarkdown(
    // Content is mirrored per locale (PLAN §8); only English exists so far.
    await readFile(join(process.cwd(), "src/content/en/theory/projectile.md"), "utf8"),
    workedExampleValues(),
  );

export async function generateMetadata(): Promise<Metadata> {
  const { frontmatter } = await loadPage();
  return {
    title: `${frontmatter.title} | ${t("app.title")}`,
    alternates: { canonical: "/theory/projectile/" },
  };
}

export default async function Page() {
  const { frontmatter, html } = await loadPage();
  return (
    <TheoryPage
      frontmatter={frontmatter}
      lab={{ href: "/lab/projectile/", label: theoryT("theory.toLab") }}
    >
      <article dangerouslySetInnerHTML={{ __html: html }} />
    </TheoryPage>
  );
}
