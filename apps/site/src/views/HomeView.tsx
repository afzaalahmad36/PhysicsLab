import { pendulumT } from "../lib/i18n/pendulum";
import { forLocale } from "../lib/i18n/server";
import { teacherT } from "../lib/i18n/teacher";
import { theoryT } from "../lib/i18n/theory";
import { LanguagePicker } from "../lib/LanguagePicker";
import { localePath, type Locale } from "../lib/locale";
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
    <main>
      <LanguagePicker locale={locale} path="/" label={siteTFor(locale)("site.language")} />
      <h1>{t("app.title")}</h1>
      <p>
        {/* A plain link, not next/link: no prefetching on slow connections, and the static export's
            prefetch files are misnamed when built on Windows. */}
        <a href={href("/lab/projectile/")}>{t("projectile.title")}</a>
      </p>
      <p>
        <a href={href("/lab/pendulum/")}>{pT("pendulum.title")}</a>
      </p>
      <p>
        <a href={href("/theory/projectile/")}>{t("nav.theory")}</a>
      </p>
      <p>
        <a href={href("/theory/pendulum/")}>{thT("theory.pendulumLink")}</a>
      </p>
      <p>
        {/* English only for now: the page has no other locale yet. */}
        <a href="/teacher/">{teachT("teacher.title")}</a>
      </p>
    </main>
  );
}
