import { pendulumT } from "../lib/i18n/pendulum";
import { forLocale } from "../lib/i18n/server";
import { teacherT } from "../lib/i18n/teacher";
import { theoryT } from "../lib/i18n/theory";
import { LanguagePicker } from "../lib/LanguagePicker";
import { localePath, type Locale } from "../lib/locale";
import { HeroArt, PendulumIcon, ProjectileIcon } from "./art";
import { SiteHeader } from "./SiteHeader";
import { pageMetadata, siteTFor, tFor } from "./shared";

export const homeMetadata = (locale: Locale) =>
  pageMetadata(locale, tFor(locale)("app.title"), "/");

export function HomeView({ locale }: { locale: Locale }) {
  const t = tFor(locale);
  const pT = forLocale(pendulumT, locale);
  const thT = forLocale(theoryT, locale);
  const teachT = forLocale(teacherT, locale);
  const href = (path: string) => localePath(locale, path);
  return (
    <>
      <SiteHeader locale={locale} />
      <main>
        <LanguagePicker locale={locale} path="/" label={siteTFor(locale)("site.language")} />
        <div className="hero">
          <div>
            <h1>{t("app.title")}</h1>
            <p>{siteTFor(locale)("site.description")}</p>
          </div>
          <HeroArt />
        </div>
        <ul className="labCards">
          <li className="labCard">
            <ProjectileIcon />
            <h2>
              {/* A plain link, not next/link: no prefetching on slow connections, and the static
                  export's prefetch files are misnamed when built on Windows. */}
              <a href={href("/lab/projectile/")}>{t("projectile.title")}</a>
            </h2>
          </li>
          <li className="labCard">
            <PendulumIcon />
            <h2>
              <a href={href("/lab/pendulum/")}>{pT("pendulum.title")}</a>
            </h2>
          </li>
        </ul>
        <ul className="more">
          <li>
            <a href={href("/theory/projectile/")}>{t("nav.theory")}</a>
          </li>
          <li>
            <a href={href("/theory/pendulum/")}>{thT("theory.pendulumLink")}</a>
          </li>
          <li>
            {/* English only for now: the page has no other locale yet. */}
            <a href="/teacher/">{teachT("teacher.title")}</a>
          </li>
        </ul>
      </main>
    </>
  );
}
