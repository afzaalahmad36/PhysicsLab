// The site header: the placeholder mark and the wordmark linking home, then the main links. Server-rendered,
// so it adds nothing to a lab's JavaScript. A real logo is the owner's decision.
import { localePath, type Locale } from "../lib/locale";
import { siteTFor, tFor } from "./shared";

export type SitePage = "home" | "projectile" | "pendulum" | "springMass" | "waves" | "ripple" | "circuit" | "teacher" | "about";

export function SiteHeader({ locale, current }: { locale: Locale; current?: SitePage }) {
  const t = siteTFor(locale);
  const links = [
    ["projectile", localePath(locale, "/lab/projectile/"), t("nav.projectile")],
    ["pendulum", localePath(locale, "/lab/pendulum/"), t("nav.pendulum")],
    ["springMass", localePath(locale, "/lab/spring-mass/"), t("nav.springMass")],
    ["waves", localePath(locale, "/lab/waves/"), t("nav.waves")],
    ["ripple", localePath(locale, "/lab/ripple/"), t("nav.ripple")],
    ["circuit", localePath(locale, "/lab/circuit/"), t("nav.circuit")],
    // English only for now: the teacher page has no other locale yet.
    ["teacher", "/teacher/", t("nav.teacher")],
    ["about", localePath(locale, "/about/"), t("nav.about")],
  ] as const;
  const here = (page: SitePage) => (current === page ? "page" : undefined);
  return (
    <header className="siteHeader">
      <a className="brand" href={localePath(locale, "/")} aria-current={here("home")}>
        {/* The app icon, a file every page shares (and the worker keeps), not markup repeated in each page. */}
        <img src="/icon.svg" alt="" width="28" height="28" />
        {tFor(locale)("app.title")}
      </a>
      <nav className="siteNav" aria-label={t("nav.label")}>
        {links.map(([page, href, label]) => (
          <a key={page} href={href} aria-current={here(page)}>
            {label}
          </a>
        ))}
      </nav>
    </header>
  );
}
