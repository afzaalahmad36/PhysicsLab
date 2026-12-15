// The server-rendered frame around the waves lab. Its own file, so the other labs' code stays out.
import styles from "../lib/lab/lab.module.css";
import { WavesLab } from "../experiments/waves/WavesLab";
import { forLocale } from "../lib/i18n/server";
import { wavesT } from "../lib/i18n/waves";
import { LanguagePicker } from "../lib/LanguagePicker";
import { commonT } from "../lib/i18n/common";
import { localePath, type Locale } from "../lib/locale";
import { gated } from "./gated";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { pageMetadata, pageTitle, siteTFor } from "./shared";

export const wavesLabMetadata = (locale: Locale) =>
  pageMetadata(
    locale,
    pageTitle(locale, forLocale(wavesT, locale)("waves.title")),
    "/lab/waves/",
  );

export function WavesLabView({ locale }: { locale: Locale }) {
  const t = forLocale(wavesT, locale);
  return (
    <>
      <SiteHeader locale={locale} current="waves" />
      <main className={styles.frame}>
        <LanguagePicker
          locale={locale}
          path="/lab/waves/"
          label={siteTFor(locale)("site.language")}
        />
        <h1>{t("waves.title")}</h1>
        <p>
          <a href={localePath(locale, "/theory/waves/")}>
            {forLocale(commonT, locale)("nav.theory")}
          </a>
        </p>
        {gated(locale, <WavesLab />)}
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
