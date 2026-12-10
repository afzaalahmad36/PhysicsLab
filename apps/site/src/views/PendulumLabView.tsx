// The server-rendered frame around the pendulum lab. Its own file, so the projectile's code stays out.
import styles from "../lib/lab/lab.module.css";
import { PendulumLab } from "../experiments/pendulum/PendulumLab";
import { pendulumT } from "../lib/i18n/pendulum";
import { forLocale } from "../lib/i18n/server";
import { LanguagePicker } from "../lib/LanguagePicker";
import { localePath, type Locale } from "../lib/locale";
import { gated } from "./gated";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { pageMetadata, pageTitle, siteTFor } from "./shared";

export const pendulumLabMetadata = (locale: Locale) =>
  pageMetadata(
    locale,
    pageTitle(locale, forLocale(pendulumT, locale)("pendulum.title")),
    "/lab/pendulum/",
  );

export function PendulumLabView({ locale }: { locale: Locale }) {
  const t = forLocale(pendulumT, locale);
  return (
    <>
      <SiteHeader locale={locale} current="pendulum" />
      <main className={styles.frame}>
      <LanguagePicker locale={locale} path="/lab/pendulum/" label={siteTFor(locale)("site.language")} />
      <h1>{t("pendulum.title")}</h1>
      <p>
        <a href={localePath(locale, "/theory/pendulum/")}>{t("nav.theory")}</a>
      </p>
      {gated(locale, <PendulumLab />)}
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
