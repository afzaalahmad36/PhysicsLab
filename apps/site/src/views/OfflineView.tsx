import { pendulumT } from "../lib/i18n/pendulum";
import { springMassT } from "../lib/i18n/spring-mass";
import { forLocale } from "../lib/i18n/server";
import { localePath, type Locale } from "../lib/locale";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { pageMetadata, pageTitle, siteTFor, tFor } from "./shared";

export const offlineMetadata = (locale: Locale) => ({
  ...pageMetadata(locale, pageTitle(locale, siteTFor(locale)("offline.title")), "/offline/"),
  robots: { index: false },
});

/** What the service worker shows when a page is not on the device and the network is down. */
export function OfflineView({ locale }: { locale: Locale }) {
  const t = tFor(locale);
  const site = siteTFor(locale);
  return (
    <>
      <SiteHeader locale={locale} />
      <main className="narrow">
      <h1>{site("offline.title")}</h1>
      <p>{site("offline.body")}</p>
      <ul className="more">
        <li>
          <a href={localePath(locale, "/")}>{t("app.title")}</a>
        </li>
        <li>
          <a href={localePath(locale, "/lab/projectile/")}>{t("projectile.title")}</a>
        </li>
        <li>
          <a href={localePath(locale, "/lab/pendulum/")}>{forLocale(pendulumT, locale)("pendulum.title")}</a>
        </li>
        <li>
          <a href={localePath(locale, "/lab/spring-mass/")}>
            {forLocale(springMassT, locale)("springMass.title")}
          </a>
        </li>
      </ul>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
