// What every server-rendered page needs: its strings in the page's locale, its title, its links.
import type { Metadata } from "next";
import { t as enT } from "../lib/i18n";
import { forLocale } from "../lib/i18n/server";
import { siteT as enSiteT } from "../lib/i18n/site";
import { localePath, type Locale } from "../lib/locale";

export const tFor = (locale: Locale) => forLocale(enT, locale);
export const siteTFor = (locale: Locale) => forLocale(enSiteT, locale);

/** "Page | PhysicsLab" as one message, so a language can order or punctuate it its own way. */
export const pageTitle = (locale: Locale, page: string) =>
  siteTFor(locale)("site.title", { page, app: tFor(locale)("app.title") });

/** Title, canonical link and, for a non-English page, no indexing and the right language tag. */
export function pageMetadata(locale: Locale, title: string, path: string): Metadata {
  return {
    title,
    alternates: { canonical: localePath(locale, path) },
    ...(locale === "en" ? {} : { robots: { index: false } }),
  };
}
