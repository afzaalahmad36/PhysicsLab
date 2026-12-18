// The theory pages: server components only, so they ship no JavaScript of their own.
import { smallAngleTable, theoryValues } from "../experiments/pendulum/theory-values";
import { workedExampleValues } from "../experiments/projectile/worked-example";
import { springTheoryValues } from "../experiments/spring-mass/theory-values";
import { circuitTheoryValues } from "../experiments/circuit/theory-values";
import { rippleTheoryValues } from "../experiments/ripple/theory-values";
import { wavesTheoryValues } from "../experiments/waves/theory-values";
import { loadTheory } from "../lib/content/load";
import { TheoryPage } from "../lib/content/TheoryPage";
import { formatNumber } from "../lib/format";
import { forLocale } from "../lib/i18n/server";
import { circuitT } from "../lib/i18n/circuit";
import { pendulumT } from "../lib/i18n/pendulum";
import { rippleT } from "../lib/i18n/ripple";
import { springMassT } from "../lib/i18n/spring-mass";
import { wavesT } from "../lib/i18n/waves";
import { theoryT } from "../lib/i18n/theory";
import { LanguagePicker } from "../lib/LanguagePicker";
import { localePath, type Locale } from "../lib/locale";
import { pageMetadata, pageTitle, siteTFor, tFor } from "./shared";

const loadProjectile = (locale: Locale) =>
  loadTheory(locale, "projectile", workedExampleValues());
const loadPendulum = (locale: Locale) => loadTheory(locale, "pendulum", theoryValues());

export async function projectileTheoryMetadata(locale: Locale) {
  const { frontmatter } = await loadProjectile(locale);
  return pageMetadata(locale, pageTitle(locale, frontmatter.title), "/theory/projectile/");
}

export async function ProjectileTheoryView({ locale }: { locale: Locale }) {
  const { frontmatter, html, toc } = await loadProjectile(locale);
  return (
    <>
      <LanguagePicker locale={locale} path="/theory/projectile/" label={siteTFor(locale)("site.language")} />
      <TheoryPage
        locale={locale}
        frontmatter={frontmatter}
        toc={toc}
        lab={{
          href: localePath(locale, "/lab/projectile/"),
          label: forLocale(theoryT, locale)("theory.toLab"),
          title: tFor(locale)("projectile.title"),
        }}
      >
        <article dangerouslySetInnerHTML={{ __html: html }} />
      </TheoryPage>
    </>
  );
}

/** Where the computed table goes in the text. */
const TABLE_MARK = "<p>[[small-angle-table]]</p>";

function SmallAngleTable({ locale }: { locale: Locale }) {
  const t = forLocale(theoryT, locale);
  // i18n:TRANSLATOR: the % sign is written here; digits stay Latin with a decimal dot (docs/I18N.md).
  const percent = (fraction: number) => `${formatNumber(100 * fraction, 2)}%`;
  const columns = ["degrees", "radians", "sine", "force", "period"] as const;
  return (
    // Focusable so that a narrow screen can scroll it from the keyboard.
    <div role="region" aria-label={t("theory.table.caption")} tabIndex={0}>
      <table data-testid="small-angle-table">
        <caption>{t("theory.table.caption")}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {t(`theory.table.${column}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {smallAngleTable().map((row) => (
            <tr key={row.degrees}>
              <th scope="row">{row.degrees}°</th>
              <td>{formatNumber(row.radians, 4)}</td>
              <td>{formatNumber(row.sine, 4)}</td>
              <td>{percent(row.forceExcess)}</td>
              <td>{percent(row.periodExcess)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export async function pendulumTheoryMetadata(locale: Locale) {
  const { frontmatter } = await loadPendulum(locale);
  return pageMetadata(locale, pageTitle(locale, frontmatter.title), "/theory/pendulum/");
}

export async function PendulumTheoryView({ locale }: { locale: Locale }) {
  const { frontmatter, html, toc } = await loadPendulum(locale);
  const [before, after, ...more] = html.split(TABLE_MARK);
  if (before === undefined || after === undefined || more.length > 0) {
    throw new Error("The pendulum theory text needs exactly one table mark");
  }
  return (
    <>
      <LanguagePicker locale={locale} path="/theory/pendulum/" label={siteTFor(locale)("site.language")} />
      <TheoryPage
        locale={locale}
        frontmatter={frontmatter}
        toc={toc}
        lab={{
          href: localePath(locale, "/lab/pendulum/"),
          label: forLocale(theoryT, locale)("theory.toPendulumLab"),
          title: forLocale(pendulumT, locale)("pendulum.title"),
        }}
      >
        <article>
          <div dangerouslySetInnerHTML={{ __html: before }} />
          <SmallAngleTable locale={locale} />
          <div dangerouslySetInnerHTML={{ __html: after }} />
        </article>
      </TheoryPage>
    </>
  );
}

const loadSpringMass = (locale: Locale) =>
  loadTheory(locale, "spring-mass", springTheoryValues());

export async function springMassTheoryMetadata(locale: Locale) {
  const { frontmatter } = await loadSpringMass(locale);
  return pageMetadata(locale, pageTitle(locale, frontmatter.title), "/theory/spring-mass/");
}

export async function SpringMassTheoryView({ locale }: { locale: Locale }) {
  const { frontmatter, html, toc } = await loadSpringMass(locale);
  return (
    <>
      <LanguagePicker locale={locale} path="/theory/spring-mass/" label={siteTFor(locale)("site.language")} />
      <TheoryPage
        locale={locale}
        frontmatter={frontmatter}
        toc={toc}
        lab={{
          href: localePath(locale, "/lab/spring-mass/"),
          label: forLocale(theoryT, locale)("theory.toSpringLab"),
          title: forLocale(springMassT, locale)("springMass.title"),
        }}
      >
        <article dangerouslySetInnerHTML={{ __html: html }} />
      </TheoryPage>
    </>
  );
}

const loadWaves = (locale: Locale) => loadTheory(locale, "waves", wavesTheoryValues());

export async function wavesTheoryMetadata(locale: Locale) {
  const { frontmatter } = await loadWaves(locale);
  return pageMetadata(locale, pageTitle(locale, frontmatter.title), "/theory/waves/");
}

export async function WavesTheoryView({ locale }: { locale: Locale }) {
  const { frontmatter, html, toc } = await loadWaves(locale);
  return (
    <>
      <LanguagePicker locale={locale} path="/theory/waves/" label={siteTFor(locale)("site.language")} />
      <TheoryPage
        locale={locale}
        frontmatter={frontmatter}
        toc={toc}
        lab={{
          href: localePath(locale, "/lab/waves/"),
          label: forLocale(theoryT, locale)("theory.toWavesLab"),
          title: forLocale(wavesT, locale)("waves.title"),
        }}
      >
        <article dangerouslySetInnerHTML={{ __html: html }} />
      </TheoryPage>
    </>
  );
}

const loadRipple = (locale: Locale) => loadTheory(locale, "ripple", rippleTheoryValues());

export async function rippleTheoryMetadata(locale: Locale) {
  const { frontmatter } = await loadRipple(locale);
  return pageMetadata(locale, pageTitle(locale, frontmatter.title), "/theory/ripple/");
}

export async function RippleTheoryView({ locale }: { locale: Locale }) {
  const { frontmatter, html, toc } = await loadRipple(locale);
  return (
    <>
      <LanguagePicker locale={locale} path="/theory/ripple/" label={siteTFor(locale)("site.language")} />
      <TheoryPage
        locale={locale}
        frontmatter={frontmatter}
        toc={toc}
        lab={{
          href: localePath(locale, "/lab/ripple/"),
          label: forLocale(theoryT, locale)("theory.toRippleLab"),
          title: forLocale(rippleT, locale)("ripple.title"),
        }}
      >
        <article dangerouslySetInnerHTML={{ __html: html }} />
      </TheoryPage>
    </>
  );
}

const loadCircuit = (locale: Locale) => loadTheory(locale, "circuit", circuitTheoryValues());

export async function circuitTheoryMetadata(locale: Locale) {
  const { frontmatter } = await loadCircuit(locale);
  return pageMetadata(locale, pageTitle(locale, frontmatter.title), "/theory/circuit/");
}

export async function CircuitTheoryView({ locale }: { locale: Locale }) {
  const { frontmatter, html, toc } = await loadCircuit(locale);
  return (
    <>
      <LanguagePicker locale={locale} path="/theory/circuit/" label={siteTFor(locale)("site.language")} />
      <TheoryPage
        locale={locale}
        frontmatter={frontmatter}
        toc={toc}
        lab={{
          href: localePath(locale, "/lab/circuit/"),
          label: forLocale(theoryT, locale)("theory.toCircuitLab"),
          title: forLocale(circuitT, locale)("circuit.title"),
        }}
      >
        <article dangerouslySetInnerHTML={{ __html: html }} />
      </TheoryPage>
    </>
  );
}
