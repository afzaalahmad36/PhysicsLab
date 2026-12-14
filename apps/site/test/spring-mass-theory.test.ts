// The spring-mass theory page: every formula is checked against the engine, and every computed number
// comes from the code.
import { readFileSync } from "node:fs";
import {
  simulate,
  springMassCriticalDampingKgPerS,
  springMassDampedPeriodS,
  springMassDampingRegime,
  springMassModel,
  springMassPeriodS,
  type SpringMassParams,
} from "@physicslab/physics-engine";
import { describe, expect, it } from "vitest";
import { SYLLABUS_TAGS } from "../src/content/syllabus";
import {
  springTheoryValues,
  WORKED_EXAMPLE,
  workedExampleNumbers,
} from "../src/experiments/spring-mass/theory-values";
import { renderMarkdown } from "../src/lib/content/render";
import { SPRING_MASS_KG, truePeriodS } from "../src/lib/measurement/spring-mass-readings";

const source = readFileSync("src/content/en/theory/spring-mass.md", "utf8").replace(/\r\n/g, "\n");
const { frontmatter, html } = await renderMarkdown(source, springTheoryValues());
const between = (from: string, to: string) => source.slice(source.indexOf(from), source.indexOf(to));
const derivation = between("## Derivation", "## Worked example");
const example = between("## Worked example", "## Common misconceptions");

const CASES: SpringMassParams[] = [
  { massKg: 0.5, stiffnessNPerM: 20, amplitudeM: 0.2, dampingKgPerS: 0 },
  { massKg: 0.1, stiffnessNPerM: 100, amplitudeM: 0.02, dampingKgPerS: 0 },
  { massKg: 4, stiffnessNPerM: 3, amplitudeM: 0.5, dampingKgPerS: 0 },
];
const STATES = [
  { xM: 0.12, vMps: -0.7 },
  { xM: -0.04, vMps: 2 },
];
const TIMES = [0, 0.37, 1.3];

const at = (p: SpringMassParams, t: number) => {
  const state = springMassModel.analytical?.(p, t);
  if (!state) throw new Error("no analytical solution");
  return state;
};
const rate = (p: SpringMassParams, s: (typeof STATES)[number]) =>
  springMassModel.derivative(s, p, 0);
const omega0 = (p: SpringMassParams) => Math.sqrt(p.stiffnessNPerM / p.massKg);
const critical = (p: SpringMassParams) =>
  springMassCriticalDampingKgPerS(p.massKg, p.stiffnessNPerM);
/** The case with damping at `share` of critical. */
const damped = (p: SpringMassParams, share: number): SpringMassParams => ({
  ...p,
  dampingKgPerS: share * critical(p),
});
const gamma = (p: SpringMassParams) => p.dampingKgPerS / (2 * p.massKg);
const energies = (p: SpringMassParams) =>
  simulate(springMassModel, p, { solver: "rk4", dt: 0.0005, tMax: 0.5 });

/** x(t) = A e^(−γt) (the bracket), against the engine. */
function dampedCheck(p: SpringMassParams, bracket: (t: number) => number) {
  for (const t of TIMES) {
    expect(at(p, t).xM).toBeCloseTo(p.amplitudeM * Math.exp(-gamma(p) * t) * bracket(t), 12);
  }
}

/** One check per `<!-- formula: id -->` in the derivation, written as the page writes it. */
const CHECKS: Record<string, (p: SpringMassParams) => void> = {
  // F = m x'', so the engine's acceleration times m is the force.
  hooke: (p) => {
    for (const s of STATES) {
      expect(p.massKg * rate(p, s).vMps).toBeCloseTo(-p.stiffnessNPerM * s.xM, 12);
    }
  },
  newton: (p) => {
    for (const s of STATES) {
      expect(rate(p, s).xM).toBe(s.vMps);
      expect(p.massKg * rate(p, s).vMps).toBeCloseTo(-p.stiffnessNPerM * s.xM, 12);
    }
  },
  omega: (p) => {
    for (const s of STATES) {
      expect(rate(p, s).vMps).toBeCloseTo(-(omega0(p) ** 2) * s.xM, 10);
    }
  },
  solution: (p) => {
    for (const t of TIMES) {
      expect(at(p, t).xM).toBeCloseTo(p.amplitudeM * Math.cos(omega0(p) * t), 12);
    }
  },
  velocity: (p) => {
    for (const t of TIMES) {
      expect(at(p, t).vMps).toBeCloseTo(
        -omega0(p) * p.amplitudeM * Math.sin(omega0(p) * t),
        12,
      );
    }
  },
  "max-speed": (p) => {
    const quarter = springMassPeriodS(p.massKg, p.stiffnessNPerM) / 4;
    expect(Math.abs(at(p, quarter).vMps)).toBeCloseTo(omega0(p) * p.amplitudeM, 12);
  },
  period: (p) => {
    const T0 = 2 * Math.PI * Math.sqrt(p.massKg / p.stiffnessNPerM);
    expect(springMassPeriodS(p.massKg, p.stiffnessNPerM)).toBeCloseTo(T0, 12);
    expect(at(p, T0).xM).toBeCloseTo(p.amplitudeM, 10);
  },
  energy: (p) => {
    const trace = energies(p);
    const { xM, vMps, energyJ } = trace.channels as Record<string, Float64Array>;
    for (const i of [0, 100, 700]) {
      const E = 0.5 * p.massKg * (vMps?.[i] ?? 0) ** 2 + 0.5 * p.stiffnessNPerM * (xM?.[i] ?? 0) ** 2;
      expect(energyJ?.[i]).toBeCloseTo(E, 12);
    }
  },
  "energy-total": (p) => {
    const start = 0.5 * p.stiffnessNPerM * p.amplitudeM ** 2;
    for (const E of energies(p).channels.energyJ as Float64Array) {
      expect(E / start).toBeCloseTo(1, 8);
    }
  },
  // The lab's hidden truth in Measure mode follows the same formula.
  "heavy-spring": () => {
    const setup = { seed: 3, noise: false, springMass: true, amplitudeM: 0.1, oscillations: 10 };
    const bare = { ...setup, springMass: false };
    for (const m of [0.1, 1, 5]) {
      const ratio = truePeriodS(setup, m) / truePeriodS(bare, m);
      expect(ratio).toBeCloseTo(Math.sqrt((m + SPRING_MASS_KG / 3) / m), 12);
    }
  },
  damped: (p) => {
    const c = 0.4;
    for (const s of STATES) {
      expect(p.massKg * rate({ ...p, dampingKgPerS: c }, s).vMps).toBeCloseTo(
        -p.stiffnessNPerM * s.xM - c * s.vMps,
        12,
      );
    }
  },
  "energy-rate": (p) => {
    const d = damped(p, 0.2);
    const h = 1e-5;
    const E = (t: number) => {
      const { xM, vMps } = at(d, t);
      return 0.5 * d.massKg * vMps ** 2 + 0.5 * d.stiffnessNPerM * xM ** 2;
    };
    for (const t of [0.37, 1.3]) {
      expect((E(t + h) - E(t - h)) / (2 * h)).toBeCloseTo(-d.dampingKgPerS * at(d, t).vMps ** 2, 6);
    }
  },
  critical: (p) => {
    const c = 2 * Math.sqrt(p.massKg * p.stiffnessNPerM);
    expect(critical(p)).toBeCloseTo(c, 12);
    for (const [share, regime] of [
      [0.99, "underdamped"],
      [1, "critical"],
      [1.01, "overdamped"],
    ] as const) {
      expect(springMassDampingRegime(p.massKg, p.stiffnessNPerM, share * c)).toBe(regime);
    }
  },
  // γ is the rate of the envelope: after one damped period the swing is smaller by e^(−γT_d).
  gamma: (p) => {
    const d = damped(p, 0.2);
    const T = springMassDampedPeriodS(d.massKg, d.stiffnessNPerM, d.dampingKgPerS);
    expect(at(d, T).xM / d.amplitudeM).toBeCloseTo(
      Math.exp((-d.dampingKgPerS / (2 * d.massKg)) * T),
      10,
    );
  },
  "damped-frequency": (p) => {
    const d = damped(p, 0.2);
    const wd = Math.sqrt(omega0(d) ** 2 - gamma(d) ** 2);
    const T = springMassDampedPeriodS(d.massKg, d.stiffnessNPerM, d.dampingKgPerS);
    expect((2 * Math.PI) / T).toBeCloseTo(wd, 12);
  },
  "damped-solution": (p) => {
    const d = damped(p, 0.2);
    const wd = Math.sqrt(omega0(d) ** 2 - gamma(d) ** 2);
    dampedCheck(d, (t) => Math.cos(wd * t) + (gamma(d) / wd) * Math.sin(wd * t));
  },
  "damped-period": (p) => {
    const d = damped(p, 0.2);
    const wd = Math.sqrt(omega0(d) ** 2 - gamma(d) ** 2);
    const T = springMassDampedPeriodS(d.massKg, d.stiffnessNPerM, d.dampingKgPerS);
    expect(T).toBeCloseTo((2 * Math.PI) / wd, 12);
    expect(T).toBeGreaterThan(springMassPeriodS(d.massKg, d.stiffnessNPerM));
  },
  "critical-solution": (p) => {
    const d = damped(p, 1);
    dampedCheck(d, (t) => 1 + gamma(d) * t);
  },
  "overdamped-solution": (p) => {
    const d = damped(p, 2);
    const beta = Math.sqrt(gamma(d) ** 2 - omega0(d) ** 2);
    dampedCheck(d, (t) => Math.cosh(beta * t) + (gamma(d) / beta) * Math.sinh(beta * t));
  },
};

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
});

describe("computed numbers", () => {
  it("the worked example agrees with an independent calculation", () => {
    const n = workedExampleNumbers();
    const { massKg: m, stiffnessNPerM: k, amplitudeM: A, dampingKgPerS: c } = WORKED_EXAMPLE;
    const w0 = Math.sqrt(k / m);
    const g = c / (2 * m);
    const wd = Math.sqrt(w0 ** 2 - g ** 2);
    expect(n.omega).toBeCloseTo(w0, 12);
    expect(n.period).toBeCloseTo((2 * Math.PI) / w0, 12);
    expect(n.frequency).toBeCloseTo(w0 / (2 * Math.PI), 12);
    expect(n.maxSpeed).toBeCloseTo(w0 * A, 12);
    expect(n.energy).toBeCloseTo(0.5 * k * A ** 2, 12);
    expect(n.critical).toBeCloseTo(2 * Math.sqrt(m * k), 12);
    expect(n.gamma).toBeCloseTo(g, 12);
    expect(n.dampedOmega).toBeCloseTo(wd, 12);
    expect(n.dampedLonger).toBeCloseTo((w0 / wd - 1) * 100, 10);
    expect(n.left).toBeCloseTo(Math.exp((-g * 2 * Math.PI) / wd) * 100, 10);
    const heavy = 2 * Math.PI * Math.sqrt((m + WORKED_EXAMPLE.springMassKg / 3) / k);
    expect(n.heavyPeriod).toBeCloseTo(heavy, 12);
    expect(c).toBeLessThan(n.critical);
  });

  it("types no numbers by hand in the worked example", () => {
    const typed = example.replace(/\{\{[A-Za-z]+\}\}/g, "").replace(/[\^_]\{?\d\}?/g, "");
    expect(typed.match(/\d{2,}|\d\.\d/g)).toBeNull();
  });

  it("does not give away the spring's mass in Measure mode", () => {
    expect(source).not.toContain(String(SPRING_MASS_KG));
    expect(WORKED_EXAMPLE.springMassKg).not.toBe(SPRING_MASS_KG);
  });

  it("uses every value and leaves no placeholder in the page", () => {
    for (const name of Object.keys(springTheoryValues())) expect(source).toContain(`{{${name}}}`);
    expect(html).not.toContain("{{");
  });
});

describe("page template", () => {
  it("has the planned sections in order", () => {
    expect([...html.matchAll(/<h2>(.*?)<\/h2>/g)].map((m) => m[1])).toEqual([
      "The question",
      "Assumptions",
      "Derivation",
      "Worked example",
      "Common misconceptions",
    ]);
  });

  it("says it is not independently reviewed", () => {
    expect(frontmatter).toMatchObject({
      lastReviewed: "never",
      reviewStatus: "draft, not independently reviewed",
    });
  });

  it("has only placeholder references and syllabus tags", () => {
    expect(frontmatter.references.length).toBeGreaterThan(0);
    for (const reference of frontmatter.references) expect(reference).toMatch(/^TODO-verify:/);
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
