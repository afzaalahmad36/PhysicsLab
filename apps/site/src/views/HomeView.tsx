import { challengeT } from "../lib/i18n/challenges";
import { homeT } from "../lib/i18n/home";
import { pendulumT } from "../lib/i18n/pendulum";
import { springMassT } from "../lib/i18n/spring-mass";
import { forLocale } from "../lib/i18n/server";
import { wavesT } from "../lib/i18n/waves";
import { rippleT } from "../lib/i18n/ripple";
import { circuitT } from "../lib/i18n/circuit";
import { teacherT } from "../lib/i18n/teacher";
import { theoryT } from "../lib/i18n/theory";
import { LanguagePicker } from "../lib/LanguagePicker";
import { localePath, type Locale } from "../lib/locale";
import { HeroArt, PendulumIcon, ProjectileIcon, SpringIcon, RippleIcon, WavesIcon, CircuitIcon } from "./art";
import { ArrowIcon, EmbedIcon, LinkIcon, OfflineIcon, PhoneIcon, PrivateIcon, ProjectorIcon } from "./icons";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { pageMetadata, siteTFor, tFor } from "./shared";

export const homeMetadata = (locale: Locale) =>
  pageMetadata(locale, tFor(locale)("app.title"), "/");

export function HomeView({ locale }: { locale: Locale }) {
  const t = tFor(locale);
  const hT = forLocale(homeT, locale);
  const pT = forLocale(pendulumT, locale);
  const sT = forLocale(springMassT, locale);
  const wT = forLocale(wavesT, locale);
  const rT = forLocale(rippleT, locale);
  const cirT = forLocale(circuitT, locale);
  const cT = forLocale(challengeT, locale);
  const thT = forLocale(theoryT, locale);
  const teachT = forLocale(teacherT, locale);
  const href = (path: string) => localePath(locale, path);
  // Plain links, not next/link: no prefetching on slow connections, and the static export's
  // prefetch files are misnamed when built on Windows.
  // The modes each lab really has. Advanced is the one marked in violet, as in the lab.
  const labs = [
    {
      path: "/lab/projectile/",
      title: t("projectile.title"),
      subject: hT("home.projectileSubject"),
      blurb: hT("home.projectileBlurb"),
      modes: [t("mode.guided"), t("mode.free"), t("mode.measure"), cT("challenge.title")],
      theory: { path: "/theory/projectile/", label: t("nav.theory") },
      Art: ProjectileIcon,
    },
    {
      path: "/lab/pendulum/",
      title: pT("pendulum.title"),
      subject: hT("home.pendulumSubject"),
      blurb: hT("home.pendulumBlurb"),
      modes: [t("mode.guided"), t("mode.free"), pT("mode.advanced"), pT("mode.measure")],
      theory: { path: "/theory/pendulum/", label: thT("theory.pendulumLink") },
      Art: PendulumIcon,
    },
    {
      path: "/lab/spring-mass/",
      title: sT("springMass.title"),
      subject: hT("home.pendulumSubject"),
      blurb: hT("home.springBlurb"),
      modes: [t("mode.guided"), t("mode.free"), sT("mode.advanced"), sT("mode.measure")],
      theory: { path: "/theory/spring-mass/", label: thT("theory.springLink") },
      Art: SpringIcon,
    },
    {
      path: "/lab/waves/",
      title: wT("waves.title"),
      subject: hT("home.wavesSubject"),
      blurb: hT("home.wavesBlurb"),
      modes: [wT("mode.travelling"), wT("mode.standing"), wT("mode.measure")],
      theory: { path: "/theory/waves/", label: thT("theory.wavesLink") },
      Art: WavesIcon,
    },
    {
      path: "/lab/ripple/",
      title: rT("ripple.title"),
      subject: hT("home.rippleSubject"),
      blurb: hT("home.rippleBlurb"),
      modes: [rT("mode.ripples"), rT("mode.pattern"), rT("mode.measure")],
      theory: { path: "/theory/ripple/", label: thT("theory.rippleLink") },
      Art: RippleIcon,
    },
    {
      path: "/lab/circuit/",
      title: cirT("circuit.title"),
      subject: hT("home.circuitSubject"),
      blurb: hT("home.circuitBlurb"),
      modes: [cirT("mode.single"), cirT("mode.series"), cirT("mode.parallel"), cirT("mode.measure")],
      theory: { path: "/theory/circuit/", label: thT("theory.circuitLink") },
      Art: CircuitIcon,
    },
  ];
  const advanced = pT("mode.advanced");
  const steps = [1, 2, 3, 4] as const;
  const facts = [
    [PhoneIcon, hT("home.factPhones")],
    [OfflineIcon, hT("home.factOffline")],
    [PrivateIcon, hT("home.factPrivate")],
  ] as const;
  const teach = [
    [LinkIcon, hT("home.teachLinks")],
    [ProjectorIcon, hT("home.teachProjector")],
    [EmbedIcon, hT("home.teachEmbed")],
  ] as const;
  return (
    <>
      <SiteHeader locale={locale} current="home" />
      <main>
        <LanguagePicker locale={locale} path="/" label={siteTFor(locale)("site.language")} />
        <div className="hero">
          <div>
            <span className="eyebrow">{hT("home.eyebrow")}</span>
            <h1>{hT("home.tagline")}</h1>
            <p className="lead">{siteTFor(locale)("site.description")}</p>
            <div className="heroActions">
              <a className="button primary" href={href("/lab/projectile/")}>
                {hT("home.openProjectile")}
                <ArrowIcon />
              </a>
              <a className="button" href={href("/lab/pendulum/")}>
                {hT("home.openPendulum")}
              </a>
            </div>
            <ul className="facts">
              {facts.map(([Icon, text]) => (
                <li key={text}>
                  <Icon />
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <HeroArt />
        </div>

        <section className="section" aria-labelledby="home-steps">
          <span className="eyebrow">{hT("home.stepsEyebrow")}</span>
          <h2 id="home-steps">{hT("home.stepsTitle")}</h2>
          <ol className="steps">
            {steps.map((n) => (
              <li key={n}>
                <b>{hT(`home.step${n}`)}</b>
                <span>{hT(`home.step${n}Body`)}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="section" aria-labelledby="home-labs">
          <span className="eyebrow">{hT("home.labsEyebrow")}</span>
          <h2 id="home-labs">{hT("home.labsTitle")}</h2>
          <p>{hT("home.labsBody")}</p>
          <ul className="labCards">
            {labs.map(({ path, title, subject, blurb, modes, theory, Art }) => (
              <li className="labCard" key={path}>
                <Art />
                <div>
                  <span className="eyebrow">{subject}</span>
                  <h3>
                    <a href={href(path)}>{title}</a>
                  </h3>
                  <p>{blurb}</p>
                  <ul className="tags" aria-label={hT("home.modes")}>
                    {modes.map((mode) => (
                      <li key={mode} className={mode === advanced ? "advanced" : undefined}>
                        {mode}
                      </li>
                    ))}
                  </ul>
                  <div className="labFoot">
                    <span aria-hidden="true">
                      {hT("home.open")}
                      <ArrowIcon />
                    </span>
                    {theory && <a href={href(theory.path)}>{theory.label}</a>}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="section" aria-labelledby="home-teach">
          <div className="teach">
            <div>
              <h2 id="home-teach">{hT("home.teachTitle")}</h2>
              <ul>
                {teach.map(([Icon, text]) => (
                  <li key={text}>
                    <Icon />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
            {/* English only for now: the page has no other locale yet. */}
            <a className="button" href="/teacher/">
              {teachT("teacher.title")}
              <ArrowIcon />
            </a>
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
