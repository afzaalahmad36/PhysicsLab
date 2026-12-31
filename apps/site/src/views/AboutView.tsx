// The About page: mission, audience, what the labs do, review status, how to contribute, licences
// and the privacy note. Server component only: no JavaScript of its own.
import { aboutT } from "../lib/i18n/about";
import { forLocale } from "../lib/i18n/server";
import { LanguagePicker } from "../lib/LanguagePicker";
import type { Locale } from "../lib/locale";
import { REPO_URL } from "../lib/site";
import { pageMetadata, pageTitle, siteTFor } from "./shared";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

export const aboutMetadata = (locale: Locale) =>
  pageMetadata(locale, pageTitle(locale, forLocale(aboutT, locale)("about.title")), "/about/");

export function AboutView({ locale }: { locale: Locale }) {
  const t = forLocale(aboutT, locale);
  const list = (keys: readonly Parameters<typeof t>[0][]) => (
    <ul>
      {keys.map((key) => (
        <li key={key}>{t(key)}</li>
      ))}
    </ul>
  );
  return (
    <>
      <SiteHeader locale={locale} current="about" />
      <main className="narrow prose">
        <LanguagePicker locale={locale} path="/about/" label={siteTFor(locale)("site.language")} />
        <h1>{t("about.title")}</h1>
        <p>{t("about.intro")}</p>

        <h2>{t("about.mission.h")}</h2>
        <p>{t("about.mission.body")}</p>

        <h2>{t("about.audience.h")}</h2>
        <p>{t("about.audience.body")}</p>

        <h2>{t("about.labs.h")}</h2>
        {list(["about.labs.projectile", "about.labs.pendulum", "about.labs.more"])}
        <p>{t("about.labs.measure")}</p>
        <p>{t("about.labs.teachers")}</p>

        <h2>{t("about.review.h")}</h2>
        <p>{t("about.review.body")}</p>
        <p>{t("about.review.report")}</p>

        <h2>{t("about.contribute.h")}</h2>
        <p>{t("about.contribute.body")}</p>
        <ul>
          <li>
            <a href={`${REPO_URL}/blob/main/CONTRIBUTING.md`}>{t("about.contribute.guide")}</a>
          </li>
          <li>
            <a href={`${REPO_URL}/issues`}>{t("about.contribute.issues")}</a>
          </li>
          <li>{t("about.contribute.contact")}</li>
        </ul>

        <h2>{t("about.attribution.h")}</h2>
        {list(["about.attribution.code", "about.attribution.content", "about.attribution.credit", "about.attribution.third"])}

        <h2 id="privacy">{t("about.privacy.h")}</h2>
        <p>{t("about.privacy.intro")}</p>
        {list([
          "about.privacy.cookies",
          "about.privacy.accounts",
          "about.privacy.analytics",
          "about.privacy.storage",
          "about.privacy.links",
          "about.privacy.worker",
          "about.privacy.host",
          "about.privacy.links.out",
        ])}
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
