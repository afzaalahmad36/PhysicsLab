// The pendulum lab without the site around it, for an iframe (Phase 4B, Stage C). The lab itself is
// unchanged. Its own file, so the projectile's code stays out.
import type { Metadata } from "next";
import { PendulumLab } from "../experiments/pendulum/PendulumLab";
import { t } from "../lib/i18n";
import { pendulumT } from "../lib/i18n/pendulum";
import { siteT } from "../lib/i18n/site";
import styles from "./embed.module.css";
import { OpenFull } from "./OpenFull";

/** Not for search results: the standalone lab is the page to find. */
export const pendulumEmbedMetadata = (): Metadata => ({
  title: siteT("site.title", { page: pendulumT("pendulum.title"), app: t("app.title") }),
  robots: { index: false },
});

export function PendulumEmbed() {
  return (
    // Named, so that it differs from the page that frames it (the teacher's preview).
    <main className={styles.embed} aria-label={pendulumT("pendulum.title")}>
      <h1 className={styles.title}>{pendulumT("pendulum.title")}</h1>
      <PendulumLab />
      <p className={styles.footer}>
        <OpenFull path="/lab/pendulum/">{siteT("embed.open")}</OpenFull>
      </p>
    </main>
  );
}
