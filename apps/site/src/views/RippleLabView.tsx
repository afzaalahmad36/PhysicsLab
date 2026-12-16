// The server-rendered frame around the ripple tank. Its own file, so the other labs' code stays out.
import styles from "../lib/lab/lab.module.css";
import { RippleLab } from "../experiments/ripple/RippleLab";
import { commonT } from "../lib/i18n/common";
import { forLocale } from "../lib/i18n/server";
import { rippleT } from "../lib/i18n/ripple";
import { LanguagePicker } from "../lib/LanguagePicker";
import { localePath, type Locale } from "../lib/locale";
import { gated } from "./gated";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { pageMetadata, pageTitle, siteTFor } from "./shared";

export const rippleLabMetadata = (locale: Locale) =>
  pageMetadata(locale, pageTitle(locale, forLocale(rippleT, locale)("ripple.title")), "/lab/ripple/");

export function RippleLabView({ locale }: { locale: Locale }) {
  const t = forLocale(rippleT, locale);
  return (
    <>
      <SiteHeader locale={locale} current="ripple" />
      <main className={styles.frame}>
        <LanguagePicker
          locale={locale}
          path="/lab/ripple/"
          label={siteTFor(locale)("site.language")}
        />
        <h1>{t("ripple.title")}</h1>
        <p>
          <a href={localePath(locale, "/theory/ripple/")}>
            {forLocale(commonT, locale)("nav.theory")}
          </a>
        </p>
        {gated(locale, <RippleLab />)}
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
