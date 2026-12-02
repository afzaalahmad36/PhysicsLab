import type { Metadata } from "next";
import { t } from "../lib/i18n";
import { pendulumT } from "../lib/i18n/pendulum";
import { theoryT } from "../lib/i18n/theory";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Page() {
  return (
    <main>
      <h1>{t("app.title")}</h1>
      <p>
        {/* A plain link, not next/link: no prefetching on slow connections, and the static export's
            prefetch files are misnamed when built on Windows. */}
        <a href="/lab/projectile/">{t("projectile.title")}</a>
      </p>
      <p>
        <a href="/lab/pendulum/">{pendulumT("pendulum.title")}</a>
      </p>
      <p>
        <a href="/theory/projectile/">{t("nav.theory")}</a>
      </p>
      <p>
        <a href="/theory/pendulum/">{theoryT("theory.pendulumLink")}</a>
      </p>
    </main>
  );
}
