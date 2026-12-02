import type { Metadata } from "next";
import { t } from "../../lib/i18n";
import { pendulumT } from "../../lib/i18n/pendulum";
import { siteT } from "../../lib/i18n/site";

export const metadata: Metadata = {
  title: `${siteT("offline.title")} | ${t("app.title")}`,
  robots: { index: false },
};

/** What the service worker shows when a page is not on the device and the network is down. */
export default function Page() {
  return (
    <main>
      <h1>{siteT("offline.title")}</h1>
      <p>{siteT("offline.body")}</p>
      <ul>
        <li>
          <a href="/">{t("app.title")}</a>
        </li>
        <li>
          <a href="/lab/projectile/">{t("projectile.title")}</a>
        </li>
        <li>
          <a href="/lab/pendulum/">{pendulumT("pendulum.title")}</a>
        </li>
      </ul>
    </main>
  );
}
