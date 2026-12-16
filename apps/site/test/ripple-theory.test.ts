// The ripple tank theory page: every formula is checked against the engine, and every computed number comes
// from the code.
import { readFileSync } from "node:fs";
import {
  rippleDisplacementM,
  rippleLineXM,
  ripplePoint,
  rippleQuantities,
  RIPPLE_CORE_RADIUS_M,
  type RippleParams,
} from "@physicslab/physics-engine";
import { describe, expect, it } from "vitest";
import { SYLLABUS_TAGS } from "../src/content/syllabus";
import {
  rippleTheoryValues,
  WORKED_EXAMPLE,
  workedExampleNumbers,
} from "../src/experiments/ripple/theory-values";
import { renderMarkdown } from "../src/lib/content/render";
import { pathsFor } from "../src/lib/measurement/ripple-points";
import { hiddenTruth, MYSTERY_WAVELENGTH, trueLineXM } from "../src/lib/measurement/ripple-readings";

const source = readFileSync("src/content/en/theory/ripple.md", "utf8").replace(/\r\n/g, "\n");
const { frontmatter, html } = await renderMarkdown(source, rippleTheoryValues());
const between = (from: string, to: string) => source.slice(source.indexOf(from), source.indexOf(to));
const derivation = between("## Derivation", "## Worked example");
const example = between("## Worked example", "## Common misconceptions");

const CASES: RippleParams[] = [
  { separationM: 0.1, wavelengthM: 0.02, frequencyHz: 1, amplitudeM: 0.002 },
  { separationM: 0.12, wavelengthM: 0.035, frequencyHz: 2, amplitudeM: 0.001 },
  { separationM: 0.2, wavelengthM: 0.013, frequencyHz: 3.5, amplitudeM: 0.002 },
];
const POINTS: [number, number][] = [
  [0.03, 0.07],
  [-0.21, 0.15],
  [0.33, 0.02],
];
const distances = (p: RippleParams, x: number, y: number) =>
  [Math.hypot(x + p.separationM / 2, y), Math.hypot(x - p.separationM / 2, y)] as const;
const oneSource = (p: RippleParams, r: number, t: number) =>
  p.amplitudeM *
  Math.sqrt(RIPPLE_CORE_RADIUS_M / r) *
  Math.sin((2 * Math.PI * r) / p.wavelengthM - 2 * Math.PI * p.frequencyHz * t);

/** One check per `<!-- formula: id -->` in the derivation, written as the page writes it. */
const CHECKS: Record<string, (p: RippleParams) => void> = {
  // With the second source far away in phase it cannot be switched off, so the engine's sum is compared
  // with the sum of two waves of this form.
  source: (p) => {
    for (const [x, y] of POINTS) {
      const [r1, r2] = distances(p, x, y);
      expect(rippleDisplacementM(p, x, y, 0.17)).toBeCloseTo(oneSource(p, r1, 0.17) + oneSource(p, r2, 0.17), 14);
    }
  },
  // The phase of one source advances one cycle per wavelength and per period.
  wavenumber: (p) => {
    const k = (2 * Math.PI) / p.wavelengthM;
    const w = 2 * Math.PI * p.frequencyHz;
    expect(k * p.wavelengthM).toBeCloseTo(2 * Math.PI, 12);
    expect(w / p.frequencyHz).toBeCloseTo(2 * Math.PI, 12);
    expect(rippleDisplacementM(p, 0.03, 0.07, 1 / p.frequencyHz)).toBeCloseTo(rippleDisplacementM(p, 0.03, 0.07, 0), 14);
  },
  speed: (p) => {
    expect(rippleQuantities(p).speedMps).toBeCloseTo(p.frequencyHz * p.wavelengthM, 14);
  },
  superposition: (p) => CHECKS.source?.(p),
  "path-difference": (p) => {
    for (const [x, y] of POINTS) {
      const [r1, r2] = distances(p, x, y);
      expect(ripplePoint(p, x, y).pathDifferenceM).toBeCloseTo(r2 - r1, 14);
    }
  },
  antinodal: (p) => {
    for (const delta of rippleQuantities(p).antinodalPathDifferencesM) {
      expect(Math.abs(delta / p.wavelengthM - Math.round(delta / p.wavelengthM))).toBeLessThan(1e-9);
      const x = rippleLineXM(p.separationM, delta, 0.15);
      expect(Math.cos((2 * Math.PI * ripplePoint(p, x, 0.15).pathDifferenceM) / p.wavelengthM)).toBeCloseTo(1, 9);
    }
  },
  nodal: (p) => {
    for (const delta of rippleQuantities(p).nodalPathDifferencesM) {
      const x = rippleLineXM(p.separationM, delta, 0.15);
      expect(Math.cos((2 * Math.PI * ripplePoint(p, x, 0.15).pathDifferenceM) / p.wavelengthM)).toBeCloseTo(-1, 9);
    }
  },
  "mean-square": (p) => {
    for (const [x, y] of POINTS) {
      const [r1, r2] = distances(p, x, y);
      const a1 = p.amplitudeM * Math.sqrt(RIPPLE_CORE_RADIUS_M / r1);
      const a2 = p.amplitudeM * Math.sqrt(RIPPLE_CORE_RADIUS_M / r2);
      const cos = Math.cos((2 * Math.PI * (r2 - r1)) / p.wavelengthM);
      expect(ripplePoint(p, x, y).meanSquareM2).toBeCloseTo((a1 * a1 + a2 * a2 + 2 * a1 * a2 * cos) / 2, 16);
    }
  },
  "line-limit": (p) => {
    const q = rippleQuantities(p);
    for (const delta of [...q.antinodalPathDifferencesM, ...q.nodalPathDifferencesM]) {
      expect(Math.abs(delta)).toBeLessThan(p.separationM);
    }
  },
  hyperbola: (p) => {
    for (const delta of rippleQuantities(p).nodalPathDifferencesM) {
      const a = Math.abs(delta) / 2;
      const bSquared = (p.separationM / 2) ** 2 - a * a;
      expect(Math.abs(rippleLineXM(p.separationM, delta, 0.11))).toBeCloseTo(a * Math.sqrt(1 + 0.11 ** 2 / bSquared), 12);
    }
  },
  // Far away, x / distance tends to sin θ = mλ/d.
  angle: (p) => {
    const x = rippleLineXM(p.separationM, -p.wavelengthM, 1000);
    expect(x / Math.hypot(x, 1000)).toBeCloseTo(p.wavelengthM / p.separationM, 6);
  },
  // The lab's Measure mode: the reading of the line of order m gives mλ exactly.
  measured: () => {
    const setup = { seed: 9, noise: false, separationM: 0.12, distanceM: 0.18 };
    for (const m of [-2, -1, 1, 2]) {
      const xM = trueLineXM(setup, m);
      if (xM === undefined) continue;
      expect(pathsFor({ order: m, separationM: 0.12, distanceM: 0.18, xM }).pathDifferenceM).toBeCloseTo(
        m * hiddenTruth(setup).wavelengthM,
        12,
      );
    }
  },
  // An approximation: close for a small angle, and low by 1 − cos θ far away.
  school: (p) => {
    const far = 1000;
    const exact = rippleLineXM(p.separationM, -p.wavelengthM, far);
    const school = (p.wavelengthM * far) / p.separationM;
    const sin = p.wavelengthM / p.separationM;
    expect(school / exact).toBeCloseTo(Math.sqrt(1 - sin * sin), 6);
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
    const { separationM: d, wavelengthM: l, frequencyHz: f, xM: x, yM: y, screenM: L } = WORKED_EXAMPLE;
    const r1 = Math.hypot(x + d / 2, y);
    const r2 = Math.hypot(x - d / 2, y);
    expect(n.speed).toBeCloseTo(100 * f * l, 12);
    expect(n.antinodal).toBe(2 * Math.floor(d / l) + 1);
    expect(n.nodal).toBe(2 * Math.floor(d / l + 0.5));
    expect(n.difference).toBeCloseTo(100 * (r2 - r1), 12);
    expect(n.cycles).toBeCloseTo((r2 - r1) / l, 12);
    const a = l / 2;
    const exact = a * Math.sqrt(1 + (L * L) / ((d / 2) ** 2 - a * a));
    expect(n.exact).toBeCloseTo(100 * exact, 10);
    expect(n.school).toBeCloseTo((100 * l * L) / d, 12);
    expect(n.low).toBeGreaterThan(0);
  });

  it("types no numbers by hand in the worked example", () => {
    const typed = example.replace(/\{\{[A-Za-z]+\}\}/g, "").replace(/[\^_]\{?\d\}?/g, "");
    expect(typed.match(/\d{2,}|\d\.\d/g)).toBeNull();
  });

  it("does not give away a hidden value of Measure mode", () => {
    const { wavelengthM } = WORKED_EXAMPLE;
    expect(wavelengthM < MYSTERY_WAVELENGTH.min || wavelengthM > MYSTERY_WAVELENGTH.max).toBe(true);
  });

  it("uses every value and leaves no placeholder in the page", () => {
    for (const name of Object.keys(rippleTheoryValues())) expect(source).toContain(`{{${name}}}`);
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
