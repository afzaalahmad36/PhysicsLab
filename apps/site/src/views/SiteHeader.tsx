// The wordmark: the text "PhysicsLab" linking home. A real logo is the owner's decision.
import { localePath, type Locale } from "../lib/locale";
import { tFor } from "./shared";

export function SiteHeader({ locale }: { locale: Locale }) {
  return (
    <header className="siteHeader">
      <a href={localePath(locale, "/")}>{tFor(locale)("app.title")}</a>
    </header>
  );
}
