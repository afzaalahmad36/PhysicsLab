// The server-rendered frame around the circuit lab. Its own file, so the other labs' code stays out.
import styles from "../lib/lab/lab.module.css";
import { CircuitLab } from "../experiments/circuit/CircuitLab";
import { circuitT } from "../lib/i18n/circuit";
import { commonT } from "../lib/i18n/common";
import { forLocale } from "../lib/i18n/server";
import { LanguagePicker } from "../lib/LanguagePicker";
import { localePath, type Locale } from "../lib/locale";
import { gated } from "./gated";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { pageMetadata, pageTitle, siteTFor } from "./shared";

export const circuitLabMetadata = (locale: Locale) =>
  pageMetadata(locale, pageTitle(locale, forLocale(circuitT, locale)("circuit.title")), "/lab/circuit/");

export function CircuitLabView({ locale }: { locale: Locale }) {
  const t = forLocale(circuitT, locale);
  return (
    <>
      <SiteHeader locale={locale} current="circuit" />
      <main className={styles.frame}>
        <LanguagePicker locale={locale} path="/lab/circuit/" label={siteTFor(locale)("site.language")} />
        <h1>{t("circuit.title")}</h1>
        <p>
          <a href={localePath(locale, "/theory/circuit/")}>{forLocale(commonT, locale)("nav.theory")}</a>
        </p>
        {gated(locale, <CircuitLab />)}
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
