import type { Metadata } from "next";
import { ProjectileLab } from "../../../experiments/projectile/ProjectileLab";
import { t } from "../../../lib/i18n";

export const metadata: Metadata = {
  title: `${t("projectile.title")} | ${t("app.title")}`,
  alternates: { canonical: "/lab/projectile/" },
};

export default function Page() {
  return (
    <main>
      <h1>{t("projectile.title")}</h1>
      <p>
        <a href="/theory/projectile/">{t("nav.theory")}</a>
      </p>
      <ProjectileLab />
    </main>
  );
}
