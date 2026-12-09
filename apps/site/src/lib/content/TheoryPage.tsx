// The layout of every theory page. A server component only, so a theory page ships no JavaScript of
// its own.
import type { ReactNode } from "react";
import { SYLLABUS_TAGS, type SyllabusTagId } from "../../content/syllabus";
import { forLocale } from "../i18n/server";
import { theoryT as englishTheoryT } from "../i18n/theory";
import type { Locale } from "../locale";
import { SiteFooter } from "../../views/SiteFooter";
import { SiteHeader } from "../../views/SiteHeader";
import type { Frontmatter } from "./render";
import styles from "./theory.module.css";

function syllabusTag(id: string) {
  if (!(id in SYLLABUS_TAGS)) throw new Error(`Unknown syllabus tag "${id}"`);
  return SYLLABUS_TAGS[id as SyllabusTagId];
}

interface Props {
  locale: Locale;
  frontmatter: Frontmatter;
  lab: { href: string; label: string };
  /** The rendered content. */
  children: ReactNode;
}

export function TheoryPage({ locale, frontmatter, lab, children }: Props) {
  const theoryT = forLocale(englishTheoryT, locale);
  const meta = [
    ["theory.author", frontmatter.author],
    ["theory.reviewer", frontmatter.reviewer],
    ["theory.reviewStatus", frontmatter.reviewStatus],
    ["theory.lastReviewed", frontmatter.lastReviewed],
  ] as const;
  const labLink = (
    <p>
      {/* Plain links, not next/link: see the note in docs/PHASE_1_SUMMARY.md. */}
      <a className="button primary" href={lab.href}>
        {lab.label}
      </a>
    </p>
  );

  return (
    <>
    <SiteHeader locale={locale} />
    <main className={styles.page}>
      {/* Built by scripts/katex-assets.ts. React moves this into <head>. */}
      <link rel="stylesheet" href="/katex/katex.css" precedence="default" />

      {frontmatter.reviewStatus !== "independently reviewed" && (
        <p className={styles.banner}>{theoryT("theory.draftBanner")}</p>
      )}
      <h1>{frontmatter.title}</h1>
      {labLink}

      {children}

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
    <SiteFooter locale={locale} />
    </>
  );
}
