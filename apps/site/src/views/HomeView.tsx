import { homeT } from "../lib/i18n/home";
import { pendulumT } from "../lib/i18n/pendulum";
import { forLocale } from "../lib/i18n/server";
import { teacherT } from "../lib/i18n/teacher";
import { theoryT } from "../lib/i18n/theory";
import { LanguagePicker } from "../lib/LanguagePicker";
import { localePath, type Locale } from "../lib/locale";
import { HeroArt, PendulumIcon, ProjectileIcon } from "./art";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { pageMetadata, siteTFor, tFor } from "./shared";

export const homeMetadata = (locale: Locale) =>
  pageMetadata(locale, tFor(locale)("app.title"), "/");

export function HomeView({ locale }: { locale: Locale }) {
  const t = tFor(locale);
  const hT = forLocale(homeT, locale);
  const pT = forLocale(pendulumT, locale);
  const thT = forLocale(theoryT, locale);
  const teachT = forLocale(teacherT, locale);
  const href = (path: string) => localePath(locale, path);
  // Plain links, not next/link: no prefetching on slow connections, and the static export's
  // prefetch files are misnamed when built on Windows.
  const tags = [hT("home.tag2d"), hT("home.tagMeasure"), hT("home.tagTheory")];
  const labs = [
    { path: "/lab/projectile/", title: t("projectile.title"), blurb: hT("home.projectileBlurb"), Icon: ProjectileIcon },
    { path: "/lab/pendulum/", title: pT("pendulum.title"), blurb: hT("home.pendulumBlurb"), Icon: PendulumIcon },
  ];
  const steps = [1, 2, 3, 4] as const;
  return (
    <>
      <SiteHeader locale={locale} current />
      <main>
        <LanguagePicker locale={locale} path="/" label={siteTFor(locale)("site.language")} />
        <div className="hero">
          <div>
            <h1>{t("app.title")}</h1>
            <p>{siteTFor(locale)("site.description")}</p>
            <p className="tagline">{hT("home.tagline")}</p>
            <div className="heroActions">
              <a className="button primary" href={href("/lab/projectile/")}>
                {hT("home.openProjectile")}
              </a>
              <a className="button" href={href("/lab/pendulum/")}>
                {hT("home.openPendulum")}
              </a>
            </div>
          </div>
          <HeroArt />
        </div>
        <ol className="steps" aria-label={hT("home.stepsLabel")}>
          {steps.map((n) => (
            <li key={n}>
              <b>{hT(`home.step${n}`)}</b>
              <span>{hT(`home.step${n}Body`)}</span>
            </li>
          ))}
        </ol>
        <ul className="labCards">
          {labs.map(({ path, title, blurb, Icon }) => (
            <li className="labCard" key={path}>
              <Icon />
              <h2>
                <a href={href(path)}>{title}</a>
              </h2>
              <p>{blurb}</p>
              <ul className="tags">
                {tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <span className="button primary" aria-hidden="true">
                {hT("home.open")}
              </span>
            </li>
          ))}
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
      <SiteFooter locale={locale} />
    </>
  );
}
