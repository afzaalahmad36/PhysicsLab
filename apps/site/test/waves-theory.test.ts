// The waves theory page: every formula is checked against the engine, and every computed number comes
// from the code.
import { readFileSync } from "node:fs";
import {
  fixedStringDisplacementM,
  fixedStringQuantities,
  stringWaveSpeedMps,
  travellingWaveDisplacementM,
  travellingWaveQuantities,
  travellingWaveTransverseVelocityMps,
  type FixedStringParams,
  type TravellingWaveParams,
} from "@physicslab/physics-engine";
import { describe, expect, it } from "vitest";
import { SYLLABUS_TAGS } from "../src/content/syllabus";
import {
  WORKED_EXAMPLE,
  wavesTheoryValues,
  workedExampleNumbers,
} from "../src/experiments/waves/theory-values";
import { renderMarkdown } from "../src/lib/content/render";
import { densityFromFit, pointsFor } from "../src/lib/measurement/waves-points";
import { fitLine } from "../src/lib/measurement/fit";
import {
  hiddenTruth,
  MYSTERY_DENSITY,
  takeReading,
  type MeasureSetup,
} from "../src/lib/measurement/waves-readings";

const source = readFileSync("src/content/en/theory/waves.md", "utf8").replace(/\r\n/g, "\n");
const { frontmatter, html } = await renderMarkdown(source, wavesTheoryValues());
const between = (from: string, to: string) => source.slice(source.indexOf(from), source.indexOf(to));
const derivation = between("## Derivation", "## Worked example");
const example = between("## Worked example", "## Common misconceptions");

const CASES: TravellingWaveParams[] = [
  { tensionN: 40, linearDensityKgPerM: 0.01, amplitudeM: 0.01, frequencyHz: 50 },
  { tensionN: 10, linearDensityKgPerM: 0.4, amplitudeM: 0.1, frequencyHz: 1 },
  { tensionN: 3, linearDensityKgPerM: 1.5, amplitudeM: 0.02, frequencyHz: 0.4 },
];
const POINTS: [number, number][] = [
  [0.13, 0.002],
  [0.7, 0.011],
  [2.1, 0.9],
];
const fixedOf = (p: TravellingWaveParams, harmonic: number, lengthM = 1.7): FixedStringParams => ({
  tensionN: p.tensionN,
  linearDensityKgPerM: p.linearDensityKgPerM,
  amplitudeM: p.amplitudeM,
  lengthM,
  harmonic,
});

const h = 1e-4;
const secondDerivatives = (y: (x: number, t: number) => number, x: number, t: number) => ({
  ytt: (y(x, t + h) - 2 * y(x, t) + y(x, t - h)) / (h * h),
  yxx: (y(x + h, t) - 2 * y(x, t) + y(x - h, t)) / (h * h),
});

/** One check per `<!-- formula: id -->` in the derivation, written as the page writes it. */
const CHECKS: Record<string, (p: TravellingWaveParams) => void> = {
  // mu y_tt = T y_xx
  "string-equation": (p) => {
    const y = (x: number, t: number) => travellingWaveDisplacementM(p, x, t);
    for (const [x, t] of POINTS) {
      const { ytt, yxx } = secondDerivatives(y, x, t);
      expect(p.linearDensityKgPerM * ytt).toBeCloseTo(p.tensionN * yxx, 0);
      expect(Math.abs(p.linearDensityKgPerM * ytt - p.tensionN * yxx)).toBeLessThan(
        1e-3 * Math.abs(p.linearDensityKgPerM * ytt) + 1e-3,
      );
    }
  },
  "wave-equation": (p) => {
    const v = stringWaveSpeedMps(p.tensionN, p.linearDensityKgPerM);
    const y = (x: number, t: number) => travellingWaveDisplacementM(p, x, t);
    for (const [x, t] of POINTS) {
      const { ytt, yxx } = secondDerivatives(y, x, t);
      expect(Math.abs(ytt - v * v * yxx)).toBeLessThan(1e-3 * Math.abs(ytt) + 1e-3);
    }
  },
  speed: (p) => {
    expect(stringWaveSpeedMps(p.tensionN, p.linearDensityKgPerM)).toBeCloseTo(
      Math.sqrt(p.tensionN / p.linearDensityKgPerM),
      12,
    );
  },
  travelling: (p) => {
    const { waveNumberRadPerM: k, angularFrequencyRadPerS: w } = travellingWaveQuantities(p);
    for (const [x, t] of POINTS) {
      expect(travellingWaveDisplacementM(p, x, t)).toBeCloseTo(p.amplitudeM * Math.sin(k * x - w * t), 12);
    }
  },
  wavenumber: (p) => {
    const q = travellingWaveQuantities(p);
    expect(q.waveNumberRadPerM).toBeCloseTo((2 * Math.PI) / q.wavelengthM, 10);
    expect(q.angularFrequencyRadPerS).toBeCloseTo(2 * Math.PI * p.frequencyHz, 12);
  },
  "omega-k": (p) => {
    const q = travellingWaveQuantities(p);
    expect(q.angularFrequencyRadPerS / q.waveNumberRadPerM).toBeCloseTo(q.speedMps, 9);
    expect(p.frequencyHz * q.wavelengthM).toBeCloseTo(q.speedMps, 9);
  },
  wavelength: (p) => {
    const q = travellingWaveQuantities(p);
    expect(q.wavelengthM).toBeCloseTo(q.speedMps / p.frequencyHz, 12);
    const doubled = travellingWaveQuantities({ ...p, frequencyHz: 2 * p.frequencyHz });
    expect(doubled.wavelengthM).toBeCloseTo(q.wavelengthM / 2, 12);
    expect(doubled.speedMps).toBe(q.speedMps);
  },
  "transverse-velocity": (p) => {
    const { waveNumberRadPerM: k, angularFrequencyRadPerS: w } = travellingWaveQuantities(p);
    for (const [x, t] of POINTS) {
      expect(travellingWaveTransverseVelocityMps(p, x, t)).toBeCloseTo(
        -p.amplitudeM * w * Math.cos(k * x - w * t),
        10,
      );
    }
  },
  "transverse-speed": (p) => {
    const q = travellingWaveQuantities(p);
    expect(q.maxTransverseSpeedMps).toBeCloseTo(p.amplitudeM * q.angularFrequencyRadPerS, 12);
    let peak = 0;
    for (let i = 0; i < 4000; i++) {
      peak = Math.max(peak, Math.abs(travellingWaveTransverseVelocityMps(p, 0.3, (i / 4000) * 2 / p.frequencyHz)));
    }
    expect(peak).toBeCloseTo(q.maxTransverseSpeedMps, 3);
  },
  superposition: (p) => {
    const { waveNumberRadPerM: k, angularFrequencyRadPerS: w } = travellingWaveQuantities(p);
    for (const [x, t] of POINTS) {
      const sum =
        travellingWaveDisplacementM(p, x, t) + travellingWaveDisplacementM({ ...p, direction: -1 }, x, t);
      expect(sum).toBeCloseTo(2 * p.amplitudeM * Math.sin(k * x) * Math.cos(w * t), 12);
    }
  },
  nodes: (p) => {
    const f = fixedOf(p, 3);
    const { wavelengthM, nodesM } = fixedStringQuantities(f);
    nodesM.forEach((x, j) => {
      expect(x).toBeCloseTo((j * wavelengthM) / 2, 12);
      expect(Math.abs(fixedStringDisplacementM(f, x, 0.0123))).toBeLessThan(1e-12);
    });
  },
  antinodes: (p) => {
    const f = fixedOf(p, 3);
    const { wavelengthM, antinodesM } = fixedStringQuantities(f);
    antinodesM.forEach((x, j) => {
      expect(x).toBeCloseTo(((2 * j + 1) * wavelengthM) / 4, 12);
      expect(Math.abs(fixedStringDisplacementM(f, x, 0))).toBeCloseTo(f.amplitudeM, 12);
    });
  },
  "fixed-wavenumber": (p) => {
    for (let n = 1; n <= 5; n++) {
      const f = fixedOf(p, n);
      const k = (n * Math.PI) / f.lengthM;
      expect(Math.abs(Math.sin(k * f.lengthM))).toBeLessThan(1e-12);
      expect((2 * Math.PI) / k).toBeCloseTo(fixedStringQuantities(f).wavelengthM, 12);
    }
  },
  "fixed-frequency": (p) => {
    for (let n = 1; n <= 5; n++) {
      const f = fixedOf(p, n);
      expect(fixedStringQuantities(f).frequencyHz).toBeCloseTo(
        (n / (2 * f.lengthM)) * Math.sqrt(f.tensionN / f.linearDensityKgPerM),
        10,
      );
    }
  },
  "fixed-shape": (p) => {
    for (let n = 1; n <= 4; n++) {
      const f = fixedOf(p, n);
      const fn = fixedStringQuantities(f).frequencyHz;
      for (const [x, t] of [
        [0.4, 0.003],
        [1.1, 0.07],
      ] as const) {
        expect(fixedStringDisplacementM(f, x, t)).toBeCloseTo(
          f.amplitudeM * Math.sin((n * Math.PI * x) / f.lengthM) * Math.cos(2 * Math.PI * fn * t),
          12,
        );
      }
    }
  },
  // The lab's Measure mode follows the same formula: the fit of f² against T returns mu.
  "f-squared": () => {
    for (const harmonic of [1, 2, 3]) {
      const setup: MeasureSetup = { seed: 9, noise: false, lengthM: 1.3, harmonic };
      const { x, y } = pointsFor([4, 12, 20, 28, 36].map((t) => takeReading(setup, t, 0, { sigmaHz: 0, resolutionHz: 0 })));
      const fit = fitLine(x, y);
      if (!fit.ok) throw new Error(fit.problem);
      expect(fit.slope).toBeCloseTo(harmonic ** 2 / (4 * 1.3 ** 2 * hiddenTruth(setup).linearDensityKgPerM), 9);
      expect(densityFromFit(fit, 1.3, harmonic)?.value).toBeCloseTo(hiddenTruth(setup).linearDensityKgPerM, 12);
    }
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
    const { tensionN: T, linearDensityKgPerM: mu, frequencyHz: f, amplitudeM: A, lengthM: L } = WORKED_EXAMPLE;
    const v = Math.sqrt(T / mu);
    expect(n.speed).toBeCloseTo(v, 12);
    expect(n.wavelength).toBeCloseTo(v / f, 12);
    expect(n.waveNumber).toBeCloseTo((2 * Math.PI * f) / v, 12);
    expect(n.omega).toBeCloseTo(2 * Math.PI * f, 12);
    expect(n.pointSpeed).toBeCloseTo(A * 2 * Math.PI * f, 12);
    expect(n.slope).toBeCloseTo(A * ((2 * Math.PI * f) / v), 12);
    expect(n.fundamental).toBeCloseTo(v / (2 * L), 12);
    expect(n.fundamentalWavelength).toBeCloseTo(2 * L, 12);
    expect(n.third).toBeCloseTo((3 * v) / (2 * L), 12);
    expect(n.thirdWavelength).toBeCloseTo((2 * L) / 3, 12);
    // The page's own claims about the example.
    expect(n.pointSpeed).toBeLessThan(n.speed);
    expect(n.slope).toBeLessThan(0.3);
  });

  it("types no numbers by hand in the worked example", () => {
    const typed = example.replace(/\{\{[A-Za-z]+\}\}/g, "").replace(/[\^_]\{?\d\}?/g, "");
    expect(typed.match(/\d{2,}|\d\.\d/g)).toBeNull();
  });

  it("does not give away a hidden value of Measure mode", () => {
    const mu = WORKED_EXAMPLE.linearDensityKgPerM;
    const outside = mu < MYSTERY_DENSITY.min || mu > MYSTERY_DENSITY.max;
    const offGrid = Math.abs(mu / MYSTERY_DENSITY.step - Math.round(mu / MYSTERY_DENSITY.step)) > 1e-6;
    expect(outside || offGrid).toBe(true);
  });

  it("uses every value and leaves no placeholder in the page", () => {
    for (const name of Object.keys(wavesTheoryValues())) expect(source).toContain(`{{${name}}}`);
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
