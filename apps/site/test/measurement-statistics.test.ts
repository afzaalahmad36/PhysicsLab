// PLAN §10 "Measurement tools": what noise does to the fit, over many seeds.
// The coverage figures are measured, not tuned; see docs/validation/measurement.md.
import { describe, expect, it } from "vitest";
import { fitLine, gravityFromFit, speedFromFit, type LineFit } from "../src/lib/measurement/fit";
import { INSTRUMENTS, type Instruments } from "../src/lib/measurement/instruments";
import {
  hiddenTruth,
  takeReading,
  trueFlight,
  type MeasureSetup,
} from "../src/lib/measurement/readings";

const SEEDS = 4000;
const HEIGHTS = [5, 10, 15, 20, 25, 30, 35, 40];
const NO_ROUNDING: Instruments = {
  stopwatch: { sigmaS: 0.2, resolutionS: 0 },
  tape: { resolutionM: 0 },
};

/** P(|T| < 1) for Student's t with `df` degrees of freedom, by numerical integration. */
function withinOneT(df: number): number {
  // Substituting t = tan(angle) turns the infinite range into a finite one.
  const density = (angle: number) =>
    (1 + Math.tan(angle) ** 2 / df) ** (-(df + 1) / 2) / Math.cos(angle) ** 2;
  const integral = (to: number) => {
    const steps = 20_000;
    let total = 0;
    for (let i = 0; i < steps; i++) total += density(((i + 0.5) * to) / steps);
    return (total * to) / steps;
  };
  return integral(Math.PI / 4) / integral(Math.PI / 2 - 1e-9);
}

type Task = MeasureSetup["task"];

function fitSession(setup: MeasureSetup, repeats: number, instruments = INSTRUMENTS): LineFit {
  const readings = HEIGHTS.flatMap((h) =>
    Array.from({ length: repeats }, (_, attempt) => takeReading(setup, h, attempt, instruments)),
  );
  const result =
    setup.task === "g"
      ? fitLine(
          readings.map((r) => r.heightM),
          readings.map((r) => r.timeS ** 2),
        )
      : fitLine(
          readings.map((r) => r.rangeM),
          readings.map((r) => r.timeS),
        );
  if (!result.ok) throw new Error(result.problem);
  return result;
}

const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
const sdOfMean = (values: number[]) => {
  const m = mean(values);
  const variance = values.reduce((a, v) => a + (v - m) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance / values.length);
};

const base = (seed: number, task: Task = "g"): MeasureSetup => ({
  seed,
  noise: true,
  mysteryG: false,
  task,
});

describe("noise off", () => {
  it.each([false, true])("fitted g equals the true g (mystery g: %s)", (mysteryG) => {
    for (let seed = 1; seed <= 50; seed++) {
      const setup = { ...base(seed), noise: false, mysteryG };
      const g = gravityFromFit(fitSession(setup, 1, NO_ROUNDING));
      const truth = hiddenTruth(setup).gravityMps2;
      expect(Math.abs((g?.value ?? 0) - truth) / truth).toBeLessThan(1e-6);
    }
  });

  it("fitted speed equals the true speed", () => {
    for (let seed = 1; seed <= 50; seed++) {
      const setup = { ...base(seed, "speed"), noise: false };
      const u = speedFromFit(fitSession(setup, 1, NO_ROUNDING));
      const truth = hiddenTruth(setup).speedMps;
      expect(Math.abs((u?.value ?? 0) - truth) / truth).toBeLessThan(1e-6);
    }
  });
});

describe("student's t helper", () => {
  it("matches the closed forms for 1 and 2 degrees of freedom", () => {
    expect(withinOneT(1)).toBeCloseTo(0.5, 5);
    expect(withinOneT(2)).toBeCloseTo(1 / Math.sqrt(3), 5);
  });
});

describe.each([
  { task: "g" as const, repeats: 1 },
  { task: "g" as const, repeats: 5 },
  { task: "speed" as const, repeats: 1 },
  { task: "speed" as const, repeats: 5 },
])("coverage, task $task with $repeats reading(s) per height", ({ task, repeats }) => {
  it("true slope lies within one standard error about as often as t predicts", () => {
    let covered = 0;
    for (let seed = 1; seed <= SEEDS; seed++) {
      const setup = base(seed, task);
      const fit = fitSession(setup, repeats);
      const { gravityMps2, speedMps } = hiddenTruth(setup);
      const trueSlope = task === "g" ? 2 / gravityMps2 : 1 / speedMps;
      if (Math.abs(fit.slope - trueSlope) <= fit.slopeSe) covered++;
    }
    const df = HEIGHTS.length * repeats - 2;
    const measured = covered / SEEDS;
    const expected = withinOneT(df);
    console.log(
      `coverage ${task}, ${repeats} per height, df ${df}: measured ${(100 * measured).toFixed(1)}%, ` +
        `t predicts ${(100 * expected).toFixed(1)}%`,
    );
    // About four standard errors of the simulation itself (0.0075 each).
    expect(Math.abs(measured - expected)).toBeLessThan(0.03);
  });
});

describe("bias from noise in t", () => {
  it("makes t² too large by σ², while its variance grows with height", () => {
    for (const heightM of [5, 40]) {
      const truth = trueFlight(base(1), heightM).timeS;
      const excess = Array.from(
        { length: 20_000 },
        (_, seed) => takeReading(base(seed), heightM, 0, NO_ROUNDING).timeS ** 2 - truth ** 2,
      );
      expect(Math.abs(mean(excess) - 0.04)).toBeLessThan(4 * sdOfMean(excess));
      // Var = 4t²σ² + 2σ⁴.
      const variance = mean(excess.map((e) => (e - mean(excess)) ** 2));
      expect(variance / (4 * truth ** 2 * 0.04 + 2 * 0.04 ** 2)).toBeCloseTo(1, 1);
    }
  }, 30_000);

  it("appears in the intercept and leaves the slope unbiased", () => {
    const fits = Array.from({ length: SEEDS }, (_, i) => fitSession(base(i + 1), 3));
    const intercepts = fits.map((f) => f.intercept);
    const slopes = fits.map((f) => f.slope);
    expect(Math.abs(mean(intercepts) - 0.04)).toBeLessThan(4 * sdOfMean(intercepts));
    expect(mean(intercepts)).toBeGreaterThan(4 * sdOfMean(intercepts));
    expect(Math.abs(mean(slopes) - 2 / 9.81)).toBeLessThan(4 * sdOfMean(slopes));
    console.log(
      `intercept: mean ${mean(intercepts).toFixed(4)} s² (σ² = 0.0400); ` +
        `slope/true: ${(mean(slopes) / (2 / 9.81)).toFixed(4)}`,
    );
  });

  it("is why task B fits t against R: the other way round is badly biased", () => {
    let swapped = 0;
    let correct = 0;
    const count = 1000;
    for (let seed = 1; seed <= count; seed++) {
      const setup = base(seed, "speed");
      const truth = hiddenTruth(setup).speedMps;
      const readings = HEIGHTS.map((h) => takeReading(setup, h, 0));
      const wrong = fitLine(
        readings.map((r) => r.timeS),
        readings.map((r) => r.rangeM),
      );
      if (!wrong.ok) throw new Error(wrong.problem);
      swapped += wrong.slope / truth / count;
      correct += (speedFromFit(fitSession(setup, 1))?.value ?? 0) / truth / count;
    }
    expect(swapped).toBeLessThan(0.95);
    expect(correct).toBeGreaterThan(0.98);
    expect(correct).toBeLessThan(1.03);
  });
});

describe("independence", () => {
  it("errors at different heights of one reading set are uncorrelated", () => {
    const sets = Array.from({ length: SEEDS }, (_, i) =>
      HEIGHTS.map(
        (h) => takeReading(base(i + 1), h, 0, NO_ROUNDING).timeS - trueFlight(base(i + 1), h).timeS,
      ),
    );
    const column = (j: number) => sets.map((set) => set[j] as number);
    const correlation = (a: number[], b: number[]) =>
      mean(a.map((x, i) => (x - mean(a)) * ((b[i] as number) - mean(b)))) /
      Math.sqrt(mean(a.map((x) => (x - mean(a)) ** 2)) * mean(b.map((x) => (x - mean(b)) ** 2)));
    // Neighbouring heights; about four standard errors of a zero correlation.
    for (let j = 1; j < HEIGHTS.length; j++) {
      expect(Math.abs(correlation(column(j - 1), column(j)))).toBeLessThan(4 / Math.sqrt(SEEDS));
    }
  }, 30_000);
});
