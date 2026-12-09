// The server-rendered frame around the projectile lab. Its own file, so the pendulum's code stays out.
import { ProjectileLab } from "../experiments/projectile/ProjectileLab";
import styles from "../lib/lab/lab.module.css";
import { LanguagePicker } from "../lib/LanguagePicker";
import { localePath, type Locale } from "../lib/locale";
import { gated } from "./gated";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { pageMetadata, pageTitle, siteTFor, tFor } from "./shared";

export const projectileLabMetadata = (locale: Locale) =>
  pageMetadata(locale, pageTitle(locale, tFor(locale)("projectile.title")), "/lab/projectile/");

export function ProjectileLabView({ locale }: { locale: Locale }) {
  const t = tFor(locale);
  return (
    <>
      <SiteHeader locale={locale} current="projectile" />
      <main className={styles.frame}>
      <LanguagePicker locale={locale} path="/lab/projectile/" label={siteTFor(locale)("site.language")} />
      <h1>{t("projectile.title")}</h1>
      <p>
        <a href={localePath(locale, "/theory/projectile/")}>{t("nav.theory")}</a>
      </p>
      {gated(locale, <ProjectileLab />)}
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
