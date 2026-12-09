// The layout of every theory page. A server component only, so a theory page ships no JavaScript of
// its own. On a wide screen an "On this page" list sits beside the text; it is plain links to the sections.
import type { ReactNode } from "react";
import { SYLLABUS_TAGS, type SyllabusTagId } from "../../content/syllabus";
import { forLocale } from "../i18n/server";
import { theoryT as englishTheoryT } from "../i18n/theory";
import { localePath, type Locale } from "../locale";
import { SiteFooter } from "../../views/SiteFooter";
import { SiteHeader } from "../../views/SiteHeader";
import { tFor } from "../../views/shared";
import type { Frontmatter, TocEntry } from "./render";
import styles from "./theory.module.css";

function syllabusTag(id: string) {
  if (!(id in SYLLABUS_TAGS)) throw new Error(`Unknown syllabus tag "${id}"`);
  return SYLLABUS_TAGS[id as SyllabusTagId];
}

interface Props {
  locale: Locale;
  frontmatter: Frontmatter;
  /** The sections of the rendered content, for the "On this page" list. */
  toc: readonly TocEntry[];
  lab: { href: string; label: string; title: string };
  /** The rendered content. */
  children: ReactNode;
}

export function TheoryPage({ locale, frontmatter, toc, lab, children }: Props) {
  const theoryT = forLocale(englishTheoryT, locale);
  const meta = [
    ["theory.author", frontmatter.author],
    ["theory.reviewer", frontmatter.reviewer],
    ["theory.reviewStatus", frontmatter.reviewStatus],
    ["theory.lastReviewed", frontmatter.lastReviewed],
  ] as const;
  // Plain links, not next/link: see the note in docs/PHASE_1_SUMMARY.md.
  const labLink = (
    <a className="button primary" href={lab.href}>
      {lab.label}
    </a>
  );
  const sections = [
    ...toc,
    { id: "syllabus", title: theoryT("theory.syllabus") },
    { id: "references", title: theoryT("theory.references") },
  ];

  return (
    <>
      <SiteHeader locale={locale} />
      <main className={styles.layout}>
        {/* Built by scripts/katex-assets.ts. React moves this into <head>. */}
        <link rel="stylesheet" href="/katex/katex.css" precedence="default" />

        <nav className={styles.toc} aria-labelledby="on-this-page">
          <p id="on-this-page">{theoryT("theory.onThisPage")}</p>
          <ol>
            {sections.map(({ id, title }) => (
              <li key={id}>
                <a href={`#${id}`}>{title}</a>
              </li>
            ))}
          </ol>
        </nav>

        <div className={styles.page}>
          <nav aria-label={theoryT("theory.breadcrumb")}>
            <ol className={styles.crumbs}>
              <li>
                <a href={localePath(locale, "/")}>{tFor(locale)("app.title")}</a>
              </li>
              <li>
                <a href={lab.href}>{lab.title}</a>
              </li>
              <li aria-current="page">{theoryT("theory.crumb")}</li>
            </ol>
          </nav>
          <h1>{frontmatter.title}</h1>
          {frontmatter.reviewStatus !== "independently reviewed" && (
            <p className={styles.banner}>{theoryT("theory.draftBanner")}</p>
          )}
          <p>{labLink}</p>

          {children}

          <h2 id="syllabus">{theoryT("theory.syllabus")}</h2>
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

          <h2 id="references">{theoryT("theory.references")}</h2>
          <ul>
            {frontmatter.references.map((reference) => (
              <li key={reference}>{reference}</li>
            ))}
          </ul>

          <div className={styles.next}>
            <div>
              <p className={styles.nextTitle}>{theoryT("theory.tryIt")}</p>
              <p>{theoryT("theory.tryItBody")}</p>
            </div>
            {labLink}
          </div>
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
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
