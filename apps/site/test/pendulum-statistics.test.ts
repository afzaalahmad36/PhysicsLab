// What amplitude, rounding and noise do to the fitted g. The figures are measured and printed;
// nothing is tuned. See docs/validation/measurement.md.
import { pendulumExactPeriodS } from "@physicslab/physics-engine";
import { describe, expect, it } from "vitest";
import { fitLine, type LineFit } from "../src/lib/measurement/fit";
import { INSTRUMENTS, type Instruments } from "../src/lib/measurement/instruments";
import { gravityFromFit, pointsFor } from "../src/lib/measurement/pendulum-points";
import { hiddenTruth, takeReading, type MeasureSetup } from "../src/lib/measurement/pendulum-readings";

const SEEDS = 4000;
/** Eight lengths spread over the ruler's range, as the task asks. */
const LENGTHS = [0.1, 0.514, 0.929, 1.343, 1.757, 2.171, 2.586, 3];

const setup = (seed: number, amplitudeDeg: number, noise = true): MeasureSetup => ({
  seed,
  noise,
  mysteryG: true,
  amplitudeDeg,
  oscillations: 10,
});

function fitSession(
  s: MeasureSetup,
  lengths = LENGTHS,
  repeats = 1,
  instruments = INSTRUMENTS,
): LineFit {
  const readings = lengths.flatMap((length) =>
    Array.from({ length: repeats }, (_, attempt) => takeReading(s, length, attempt, instruments)),
  );
  const { x, y } = pointsFor(readings);
  const result = fitLine(x, y);
  if (!result.ok) throw new Error(result.problem);
  return result;
}

const smallAngleRatio = (amplitudeDeg: number) =>
  pendulumExactPeriodS(1, 9.81, (amplitudeDeg * Math.PI) / 180) /
  (2 * Math.PI * Math.sqrt(1 / 9.81));

/** Fitted g / true g − 1 for one seed of every possible g, with the real instrument rounding. */
function noiseOffErrors(amplitudeDeg: number, lengths: number[]) {
  const seen = new Set<number>();
  const errors: number[] = [];
  for (let seed = 1; seen.size < 401; seed++) {
    const s = setup(seed, amplitudeDeg, false);
    const g = hiddenTruth(s).gravityMps2;
    if (seen.has(g)) continue;
    seen.add(g);
    errors.push((gravityFromFit(fitSession(s, lengths))?.value ?? Number.NaN) / g - 1);
  }
  return { min: Math.min(...errors), max: Math.max(...errors) };
}

const percent = (x: number) => `${(100 * x).toFixed(3)}%`;

describe("noise off, spread lengths, every mystery g", () => {
  it("at 5° the fitted g is within 0.15% (the small-angle bias is 0.095%)", () => {
    const { min, max } = noiseOffErrors(5, LENGTHS);
    console.log(`g error, noise off, 5°: ${percent(min)} to ${percent(max)}`);
    expect(Math.max(Math.abs(min), Math.abs(max))).toBeLessThan(0.0015);
    expect(max).toBeLessThan(0);
  });

  it("at 60° the fitted g is about 13.2% low", () => {
    const { min, max } = noiseOffErrors(60, LENGTHS);
    console.log(`g error, noise off, 60°: ${percent(min)} to ${percent(max)}`);
    expect(min).toBeGreaterThan(-0.1325);
    expect(max).toBeLessThan(-0.131);
  });

  it("at 60° the slope is higher than at 5°, not lower", () => {
    const s = setup(1, 5, false);
    const rise = fitSession({ ...s, amplitudeDeg: 60 }).slope / fitSession(s).slope - 1;
    expect(rise).toBeCloseTo((smallAngleRatio(60) / smallAngleRatio(5)) ** 2 - 1, 2);
    expect(rise).toBeGreaterThan(0.14);
  });

  it.each([
    ["short", [0.1, 0.15, 0.2]],
    ["close", [1, 1.05, 1.1]],
  ])("%s lengths let rounding alone move g by several tenths of a percent", (name, lengths) => {
    const { min, max } = noiseOffErrors(5, lengths);
    console.log(`g error, noise off, 5°, ${name} lengths: ${percent(min)} to ${percent(max)}`);
    expect(Math.max(-min, max)).toBeGreaterThan(0.003);
  });
});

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

describe.each([
  { amplitudeDeg: 5, repeats: 1 },
  { amplitudeDeg: 5, repeats: 5 },
  { amplitudeDeg: 60, repeats: 1 },
  { amplitudeDeg: 60, repeats: 5 },
])("coverage at $amplitudeDeg° with $repeats timing(s) per length", ({ amplitudeDeg, repeats }) => {
  it("measures both kinds of coverage", () => {
    let slopeCovered = 0;
    let truthCovered = 0;
    const relative: number[] = [];
    const ratio = smallAngleRatio(amplitudeDeg);
    for (let seed = 1; seed <= SEEDS; seed++) {
      const s = setup(seed, amplitudeDeg);
      const fit = fitSession(s, LENGTHS, repeats);
      const g = hiddenTruth(s).gravityMps2;
      const estimate = gravityFromFit(fit);
      if (!estimate) throw new Error("no estimate");
      // The slope that noise-free readings would give.
      if (Math.abs(fit.slope - (4 * Math.PI ** 2 * ratio ** 2) / g) <= fit.slopeSe) slopeCovered++;
      if (Math.abs(estimate.value - g) <= estimate.uncertainty) truthCovered++;
      relative.push(estimate.uncertainty / estimate.value);
    }
    const expected = withinOneT(LENGTHS.length * repeats - 2);
    const slope = slopeCovered / SEEDS;
    const truth = truthCovered / SEEDS;
    relative.sort((a, b) => a - b);
    console.log(
      `coverage ${amplitudeDeg}°, ${repeats} per length: slope ${percent(slope)} ` +
        `(t predicts ${percent(expected)}), true g ${percent(truth)}, ` +
        `median Δg/g ${percent(relative[SEEDS / 2] ?? Number.NaN)}`,
    );
    // About four standard errors of the simulation itself (0.0075 each).
    expect(Math.abs(slope - expected)).toBeLessThan(0.03);
    if (amplitudeDeg === 5) {
      expect(Math.abs(truth - expected)).toBeLessThan(0.03);
    } else {
      // The error bar is precise but the model is wrong.
      expect(truth).toBeLessThan(0.01);
    }
  }, 60_000);
});

// The intercept bias σ²/N² = 0.0004 s² at σ = 0.2 s is as small as its own scatter over a few
// thousand seeds, so it is tested with σ exaggerated tenfold (0.04 s²). The slope is also checked
// at the real σ.
describe("bias from noise", () => {
  const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
  const sdOfMean = (v: number[]) =>
    Math.sqrt(v.reduce((a, x) => a + (x - mean(v)) ** 2, 0) / (v.length - 1) / v.length);

  it.each([
    [5, 0.2],
    [5, 2],
    [60, 0.2],
    [60, 2],
  ])("at %i° with σ = %f s: intercept σ²/N², slope unbiased", (amplitudeDeg, sigmaS) => {
    const instruments: Instruments = {
      stopwatch: { sigmaS, resolutionS: 0.01 },
      tape: INSTRUMENTS.tape,
    };
    const ratio = smallAngleRatio(amplitudeDeg);
    const intercepts: number[] = [];
    const slopes: number[] = [];
    for (let seed = 1; seed <= SEEDS; seed++) {
      const s = setup(seed, amplitudeDeg);
      const fit = fitSession(s, LENGTHS, 3, instruments);
      intercepts.push(fit.intercept);
      slopes.push(fit.slope / ((4 * Math.PI ** 2 * ratio ** 2) / hiddenTruth(s).gravityMps2));
    }
    const expected = sigmaS ** 2 / 100;
    console.log(
      `bias ${amplitudeDeg}°, σ ${sigmaS} s: intercept ${mean(intercepts).toFixed(5)} ± ` +
        `${sdOfMean(intercepts).toFixed(5)} s² (σ²/N² = ${expected.toFixed(4)}), ` +
        `slope / noise-free ${mean(slopes).toFixed(5)} ± ${sdOfMean(slopes).toFixed(5)}`,
    );
    expect(Math.abs(mean(intercepts) - expected)).toBeLessThan(4 * sdOfMean(intercepts));
    expect(Math.abs(mean(slopes) - 1)).toBeLessThan(4 * sdOfMean(slopes));
    if (sigmaS === 2) expect(mean(intercepts)).toBeGreaterThan(4 * sdOfMean(intercepts));
  }, 60_000);
});
