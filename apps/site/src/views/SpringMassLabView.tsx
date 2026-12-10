// The server-rendered frame around the spring-mass lab. Its own file, so the other labs' code stays
// out. There is no theory page yet (Phase 6B), so no link to one.
import styles from "../lib/lab/lab.module.css";
import { SpringMassLab } from "../experiments/spring-mass/SpringMassLab";
import { forLocale } from "../lib/i18n/server";
import { springMassT } from "../lib/i18n/spring-mass";
import { LanguagePicker } from "../lib/LanguagePicker";
import type { Locale } from "../lib/locale";
import { gated } from "./gated";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { pageMetadata, pageTitle, siteTFor } from "./shared";

export const springMassLabMetadata = (locale: Locale) =>
  pageMetadata(
    locale,
    pageTitle(locale, forLocale(springMassT, locale)("springMass.title")),
    "/lab/spring-mass/",
  );

export function SpringMassLabView({ locale }: { locale: Locale }) {
  const t = forLocale(springMassT, locale);
  return (
    <>
      <SiteHeader locale={locale} current="springMass" />
      <main className={styles.frame}>
        <LanguagePicker
          locale={locale}
          path="/lab/spring-mass/"
          label={siteTFor(locale)("site.language")}
        />
        <h1>{t("springMass.title")}</h1>
        {gated(locale, <SpringMassLab />)}
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
