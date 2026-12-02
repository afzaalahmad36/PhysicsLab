// The projectile lab without the site around it, for an iframe (Phase 4B, Stage C). The lab itself is
// unchanged, so modes, prediction locks and Measure's hidden truth are the same. Its own file, so the
// pendulum's code stays out.
import type { Metadata } from "next";
import { ProjectileLab } from "../experiments/projectile/ProjectileLab";
import { t } from "../lib/i18n";
import { siteT } from "../lib/i18n/site";
import styles from "./embed.module.css";
import { OpenFull } from "./OpenFull";

/** Not for search results: the standalone lab is the page to find. */
export const projectileEmbedMetadata = (): Metadata => ({
  title: siteT("site.title", { page: t("projectile.title"), app: t("app.title") }),
  robots: { index: false },
});

export function ProjectileEmbed() {
  return (
    // Named, so that it differs from the page that frames it (the teacher's preview).
    <main className={styles.embed} aria-label={t("projectile.title")}>
      <h1 className={styles.title}>{t("projectile.title")}</h1>
      <ProjectileLab />
      <p className={styles.footer}>
        <OpenFull path="/lab/projectile/">{siteT("embed.open")}</OpenFull>
      </p>
    </main>
  );
}
