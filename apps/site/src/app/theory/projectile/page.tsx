// Static theory page. A server component only, so it ships no JavaScript of its own.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Metadata } from "next";
import { SYLLABUS_TAGS, type SyllabusTagId } from "../../../content/syllabus";
import { workedExampleValues } from "../../../experiments/projectile/worked-example";
import { renderMarkdown } from "../../../lib/content/render";
import { t } from "../../../lib/i18n";
import { theoryT } from "../../../lib/i18n/theory";
import styles from "./theory.module.css";

const loadPage = async () =>
  renderMarkdown(
    // Content is mirrored per locale (PLAN §8); only English exists so far.
    await readFile(join(process.cwd(), "src/content/en/theory/projectile.md"), "utf8"),
    workedExampleValues(),
  );

export async function generateMetadata(): Promise<Metadata> {
  const { frontmatter } = await loadPage();
  return { title: `${frontmatter.title} | ${t("app.title")}` };
}

function syllabusTag(id: string) {
  if (!(id in SYLLABUS_TAGS)) throw new Error(`Unknown syllabus tag "${id}"`);
  return SYLLABUS_TAGS[id as SyllabusTagId];
}

export default async function Page() {
  const { frontmatter, html } = await loadPage();
  const meta = [
    ["theory.author", frontmatter.author],
    ["theory.reviewer", frontmatter.reviewer],
    ["theory.reviewStatus", frontmatter.reviewStatus],
    ["theory.lastReviewed", frontmatter.lastReviewed],
  ] as const;
  const labLink = (
    <p>
      {/* Plain links, not next/link: see the note in docs/PHASE_1_SUMMARY.md. */}
      <a href="/lab/projectile/">{theoryT("theory.toLab")}</a>
    </p>
  );

  return (
    <main className={styles.page}>
      {/* Built by scripts/katex-assets.ts. React moves this into <head>. */}
      <link rel="stylesheet" href="/katex/katex.css" precedence="default" />

      {frontmatter.reviewStatus !== "independently reviewed" && (
        <p className={styles.banner}>{theoryT("theory.draftBanner")}</p>
      )}
      <h1>{frontmatter.title}</h1>
      {labLink}

      <article dangerouslySetInnerHTML={{ __html: html }} />

      <h2>{theoryT("theory.syllabus")}</h2>
      <ul>
        {frontmatter.syllabus.map((id) => {
          const { board, class: grade, chapter, outcome } = syllabusTag(id);
          return (
            <li key={id}>
              {theoryT("theory.syllabusTag", { board, class: grade, chapter, outcome })}
            </li>
          );
        })}
      </ul>

      <h2>{theoryT("theory.references")}</h2>
      <ul>
        {frontmatter.references.map((reference) => (
          <li key={reference}>{reference}</li>
        ))}
      </ul>

      {labLink}
      <footer className={styles.meta}>
        <dl>
          {meta.map(([key, value]) => (
            <div key={key}>
              <dt>{theoryT(key)}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p>{theoryT("theory.license")}</p>
      </footer>
    </main>
  );
}
