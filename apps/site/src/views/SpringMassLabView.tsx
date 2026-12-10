// The server-rendered frame around the spring-mass lab. Its own file, so the other labs' code stays out.
import styles from "../lib/lab/lab.module.css";
import { SpringMassLab } from "../experiments/spring-mass/SpringMassLab";
import { commonT } from "../lib/i18n/common";
import { forLocale } from "../lib/i18n/server";
import { springMassT } from "../lib/i18n/spring-mass";
import { LanguagePicker } from "../lib/LanguagePicker";
import { localePath, type Locale } from "../lib/locale";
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
        <p>
          <a href={localePath(locale, "/theory/spring-mass/")}>
            {forLocale(commonT, locale)("nav.theory")}
          </a>
        </p>
        {gated(locale, <SpringMassLab />)}
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
