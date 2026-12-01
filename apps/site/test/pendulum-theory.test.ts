// The pendulum theory page: every formula is checked against the engine or an independent
// calculation, and every computed number comes from the code.
import { readFileSync } from "node:fs";
import {
  pendulumExactPeriodS,
  pendulumModel,
  pendulumSmallAnglePeriodS,
  type PendulumParams,
} from "@physicslab/physics-engine";
import { describe, expect, it } from "vitest";
import { SYLLABUS_TAGS } from "../src/content/syllabus";
import {
  smallAngleTable,
  theoryValues,
  WORKED_EXAMPLE,
  workedExampleNumbers,
} from "../src/experiments/pendulum/theory-values";
import { renderMarkdown } from "../src/lib/content/render";

const source = readFileSync("src/content/en/theory/pendulum.md", "utf8").replace(/\r\n/g, "\n");
const { frontmatter, html } = await renderMarkdown(source, theoryValues());
const between = (from: string, to: string) => source.slice(source.indexOf(from), source.indexOf(to));
const derivation = between("## Derivation", "## Worked example");
const example = between("## Worked example", "## Common misconceptions");

const DEG = Math.PI / 180;
const CASES: PendulumParams[] = [
  { lengthM: 1, gravityMps2: 9.81, amplitudeRad: 30 * DEG },
  { lengthM: 0.1, gravityMps2: 1.6, amplitudeRad: 5 * DEG },
  { lengthM: 3, gravityMps2: 25, amplitudeRad: 90 * DEG },
];
const STATES = [
  { thetaRad: 1.2, omegaRadPs: -0.7 },
  { thetaRad: -0.4, omegaRadPs: 2 },
];

const analytical = (p: PendulumParams, t: number) => {
  const state = pendulumModel.analytical?.(p, t);
  if (!state) throw new Error("no analytical solution");
  return state;
};

/** Second derivative of the small-angle solution, by central differences. */
function acceleration(p: PendulumParams, t: number): number {
  const h = 1e-4;
  const theta = (at: number) => analytical(p, at).thetaRad;
  return (theta(t + h) - 2 * theta(t) + theta(t - h)) / h ** 2;
}

/** K(k) by the midpoint rule on its defining integral: independent of the AGM in the engine. */
function ellipticK(k: number): number {
  const steps = 20_000;
  let total = 0;
  for (let i = 0; i < steps; i++) {
    const phi = ((i + 0.5) * Math.PI) / 2 / steps;
    total += 1 / Math.sqrt(1 - (k * Math.sin(phi)) ** 2);
  }
  return (total * Math.PI) / 2 / steps;
}

const exactS = (p: PendulumParams) =>
  pendulumExactPeriodS(p.lengthM, p.gravityMps2, p.amplitudeRad);
const smallS = (p: PendulumParams) => pendulumSmallAnglePeriodS(p.lengthM, p.gravityMps2);
const rate = (p: PendulumParams, s: (typeof STATES)[number]) => pendulumModel.derivative(s, p, 0);

/** One check per `<!-- formula: id -->` in the derivation, written as the page writes it. */
const CHECKS: Record<string, (p: PendulumParams) => void> = {
  // F = m L θ'', so the engine's angular acceleration times m L is the force.
  "restoring-force": (p) => {
    for (const s of STATES) {
      const mass = 0.35;
      expect(mass * p.lengthM * rate(p, s).omegaRadPs).toBeCloseTo(
        -mass * p.gravityMps2 * Math.sin(s.thetaRad),
        10,
      );
    }
  },
  newton: (p) => {
    for (const s of STATES) {
      expect(p.lengthM * rate(p, s).omegaRadPs).toBeCloseTo(
        -p.gravityMps2 * Math.sin(s.thetaRad),
        10,
      );
    }
  },
  equation: (p) => {
    for (const s of STATES) {
      expect(rate(p, s).omegaRadPs).toBeCloseTo(
        -(p.gravityMps2 / p.lengthM) * Math.sin(s.thetaRad),
        10,
      );
    }
  },
  linear: (p) => {
    for (const t of [0.1, 0.37, 1.3]) {
      const expected = -(p.gravityMps2 / p.lengthM) * analytical(p, t).thetaRad;
      expect(acceleration(p, t)).toBeCloseTo(expected, 4);
    }
  },
  solution: (p) => {
    for (const t of [0, 0.37, 1.3]) {
      const theta = p.amplitudeRad * Math.cos(Math.sqrt(p.gravityMps2 / p.lengthM) * t);
      expect(analytical(p, t).thetaRad).toBeCloseTo(theta, 12);
    }
  },
  "small-period": (p) => {
    const T0 = 2 * Math.PI * Math.sqrt(p.lengthM / p.gravityMps2);
    expect(smallS(p)).toBeCloseTo(T0, 12);
    expect(analytical(p, T0).thetaRad).toBeCloseTo(p.amplitudeRad, 10);
  },
  "exact-period": (p) => {
    const T = ((2 * smallS(p)) / Math.PI) * ellipticK(Math.sin(p.amplitudeRad / 2));
    expect(T / exactS(p)).toBeCloseTo(1, 8);
  },
  // The next term of the series is about 2.4e-4 θ⁶ (see the engine tests).
  series: (p) => {
    const a = p.amplitudeRad;
    const series = 1 + a ** 2 / 16 + (11 * a ** 4) / 3072;
    expect(Math.abs(exactS(p) / smallS(p) - series)).toBeLessThan(3e-4 * a ** 6);
  },
  "g-found": (p) => {
    const found = (4 * Math.PI ** 2 * p.lengthM) / exactS(p) ** 2;
    expect(found).toBeCloseTo((p.gravityMps2 * smallS(p) ** 2) / exactS(p) ** 2, 10);
  },
  damped: (p) => {
    for (const s of STATES) {
      const c = 0.4;
      expect(rate({ ...p, dampingPerS: c }, s).omegaRadPs).toBeCloseTo(
        -(p.gravityMps2 / p.lengthM) * Math.sin(s.thetaRad) - c * s.omegaRadPs,
        10,
      );
    }
  },
  "damped-frequency": (p) => {
    const c = 0.4;
    const wd = Math.sqrt(p.gravityMps2 / p.lengthM - c ** 2 / 4);
    // After one damped period the swing is back at the top, smaller by the damping factor.
    const period = (2 * Math.PI) / wd;
    expect(analytical({ ...p, dampingPerS: c }, period).thetaRad).toBeCloseTo(
      p.amplitudeRad * Math.exp((-c * period) / 2),
      10,
    );
  },
  "damped-solution": (p) => dampedCheck(p),
  "damped-shape": (p) => dampedCheck(p),
};

/** θ(t) = θ₀ e^(−ct/2) f(t), with f(t) = cos ω_d t + (c / 2ω_d) sin ω_d t. */
function dampedCheck(p: PendulumParams) {
  const c = 0.4;
  const wd = Math.sqrt(p.gravityMps2 / p.lengthM - c ** 2 / 4);
  for (const t of [0, 0.37, 1.3]) {
    const f = Math.cos(wd * t) + (c / (2 * wd)) * Math.sin(wd * t);
    expect(analytical({ ...p, dampingPerS: c }, t).thetaRad).toBeCloseTo(
      p.amplitudeRad * Math.exp((-c * t) / 2) * f,
      12,
    );
  }
}

describe("derivation formulas", () => {
  const ids = [...derivation.matchAll(/<!-- formula: ([a-z-]+) -->/g)].map((m) => m[1] ?? "");

  it("every displayed formula in the derivation has a check, and every check a formula", () => {
    const displayed = derivation.match(/^\$\$$/gm)?.length ?? 0;
    expect(ids).toHaveLength(displayed / 2);
    expect([...ids].sort()).toEqual(Object.keys(CHECKS).sort());
  });

  it.each(Object.keys(CHECKS))("%s agrees with the engine", (id) => {
    for (const params of CASES) CHECKS[id]?.(params);
  });

  it("types no computed percentage by hand", () => {
    expect(source.slice(source.indexOf("---\n\n")).match(/\d+\.\d+%/g)).toBeNull();
  });
});

describe("computed numbers", () => {
  it("the table matches the period integral and the sine", () => {
    for (const row of smallAngleTable()) {
      const exactRatio = (2 / Math.PI) * ellipticK(Math.sin(row.radians / 2));
      expect(1 + row.periodExcess).toBeCloseTo(exactRatio, 8);
      expect((1 + row.forceExcess) * Math.sin(row.radians)).toBeCloseTo(row.radians, 12);
      expect(row.sine).toBe(Math.sin(row.degrees * DEG));
    }
    const at60 = smallAngleTable().find((row) => row.degrees === 60);
    expect(at60?.periodExcess).toBeCloseTo(0.073182, 5);
  });

  it("the worked example agrees with an independent calculation", () => {
    const n = workedExampleNumbers();
    const { lengthM, gravityMps2, amplitudeDeg } = WORKED_EXAMPLE;
    const T0 = 2 * Math.PI * Math.sqrt(lengthM / gravityMps2);
    const T = ((2 * T0) / Math.PI) * ellipticK(Math.sin((amplitudeDeg * DEG) / 2));
    expect(n.smallPeriod).toBeCloseTo(T0, 12);
    expect(n.exactPeriod).toBeCloseTo(T, 8);
    expect(n.tenExact).toBeCloseTo(10 * T, 7);
    expect(n.gFound).toBeCloseTo((gravityMps2 * T0 ** 2) / T ** 2, 7);
    expect(n.gLow).toBeCloseTo((1 - T0 ** 2 / T ** 2) * 100, 6);
    expect(Math.abs(n.series - n.ratio)).toBeLessThan(3e-4 * n.radians ** 6);
  });

  it("types no numbers by hand in the worked example", () => {
    // Remove placeholders and powers, then no decimal or multi-digit number may remain.
    const typed = example.replace(/\{\{[A-Za-z]+\}\}/g, "").replace(/\^\{?\d\}?/g, "");
    expect(typed.match(/\d{2,}|\d\.\d/g)).toBeNull();
  });

  it("uses every value and leaves no placeholder in the page", () => {
    for (const name of Object.keys(theoryValues())) expect(source).toContain(`{{${name}}}`);
    expect(html).not.toContain("{{");
  });
});

describe("page template", () => {
  it("has the planned sections in order and one table mark", () => {
    expect([...html.matchAll(/<h2>(.*?)<\/h2>/g)].map((m) => m[1])).toEqual([
      "The question",
      "Assumptions",
      "Derivation",
      "Worked example",
      "Common misconceptions",
    ]);
    expect(html.split("<p>[[small-angle-table]]</p>")).toHaveLength(2);
  });

  it("records authorship and says it is not independently reviewed", () => {
    expect(frontmatter).toMatchObject({
      author: "Afzaal Ahmad",
      reviewer: "Afzaal Ahmad",
      lastReviewed: "never",
      reviewStatus: "draft, not independently reviewed",
    });
  });

  it("marks every reference for verification and uses only placeholder syllabus tags", () => {
    expect(frontmatter.references.length).toBeGreaterThan(0);
    for (const reference of frontmatter.references) expect(reference).toContain("verify");
    for (const id of frontmatter.syllabus) {
      expect(Object.keys(SYLLABUS_TAGS)).toContain(id);
      expect(id).toContain("TODO-verify");
    }
  });

  it("renders the maths without errors", () => {
    expect(html).toContain('class="katex"');
    expect(html).not.toContain("katex-error");
  });
});
