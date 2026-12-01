import type { Metadata } from "next";
import { PendulumLab } from "../../../experiments/pendulum/PendulumLab";
import { pendulumT as t } from "../../../lib/i18n/pendulum";

export const metadata: Metadata = { title: `${t("pendulum.title")} | ${t("app.title")}` };

export default function Page() {
  return (
    <main>
      <h1>{t("pendulum.title")}</h1>
      <p>
        <a href="/theory/pendulum/">{t("nav.theory")}</a>
      </p>
      <PendulumLab />
    </main>
  );
}
