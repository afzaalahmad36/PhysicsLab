import Link from "next/link";
import { t } from "../lib/i18n";

export default function Page() {
  return (
    <main>
      <h1>{t("app.title")}</h1>
      <p>
        <Link href="/lab/projectile">{t("projectile.title")}</Link>
      </p>
    </main>
  );
}
