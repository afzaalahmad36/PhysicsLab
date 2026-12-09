// The footer of every page except the projector view and the embeds: the licences, the draft status, and
// links to About and the repository. It is a div with the contentinfo role, not a footer element: the theory
// pages already have a footer in main, and the existing specs find that one by tag. Server-rendered, so it
// adds nothing to a lab's JavaScript.
// The projector view hides it with CSS (globals.css), because a lab's client code must not grow.
import { aboutT } from "../lib/i18n/about";
import { forLocale } from "../lib/i18n/server";
import { localePath, type Locale } from "../lib/locale";
import { REPO_URL } from "../lib/site";
import { WarningIcon } from "./icons";

export function SiteFooter({ locale }: { locale: Locale }) {
  const t = forLocale(aboutT, locale);
  return (
    <div className="siteFooter" role="contentinfo" aria-label={t("footer.label")}>
      <p>{t("footer.licence")}</p>
      <p className="draft">
        <WarningIcon />
        {t("footer.status")}
      </p>
      <ul>
        <li>
          <a href={localePath(locale, "/about/")}>{t("footer.about")}</a>
        </li>
        <li>
          <a href={REPO_URL}>{t("footer.repository")}</a>
        </li>
        <li>{t("footer.contact")}</li>
      </ul>
    </div>
  );
}
