// What noise does to the fitted mass per metre. The figures are measured and printed; nothing is tuned.
// See docs/validation/measurement.md.
import { describe, expect, it } from "vitest";
import { fitLine, type LineFit } from "../src/lib/measurement/fit";
import { densityFromFit, pointsFor } from "../src/lib/measurement/waves-points";
import { GENERATOR, hiddenTruth, takeReading, type MeasureSetup } from "../src/lib/measurement/waves-readings";

const SEEDS = 4000;
const TENSIONS = [2, 8.9, 15.7, 22.6, 29.4, 36.3, 43.1, 50];

const setup = (seed: number): MeasureSetup => ({ seed, noise: true, lengthM: 1, harmonic: 1 });

function fitSession(s: MeasureSetup, repeats: number, generator = GENERATOR): LineFit {
  const readings = TENSIONS.flatMap((tension) =>
    Array.from({ length: repeats }, (_, attempt) => takeReading(s, tension, attempt, generator)),
  );
  const { x, y } = pointsFor(readings);
  const result = fitLine(x, y);
  if (!result.ok) throw new Error(result.problem);
  return result;
}

const trueSlope = (s: MeasureSetup) => 1 / (4 * s.lengthM ** 2 * hiddenTruth(s).linearDensityKgPerM);

/** P(|T| < 1) for Student's t with `df` degrees of freedom, by numerical integration. */
function withinOneT(df: number): number {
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

const percent = (x: number) => `${(100 * x).toFixed(1)}%`;

describe.each([1, 5])("coverage, %i reading(s) per tension", (repeats) => {
  it("measures slope coverage and mu coverage", () => {
    let slopeCovered = 0;
    let muCovered = 0;
    const relative: number[] = [];
    for (let seed = 1; seed <= SEEDS; seed++) {
      const s = setup(seed);
      const fit = fitSession(s, repeats);
      const estimate = densityFromFit(fit, s.lengthM, s.harmonic);
      if (!estimate) throw new Error("no estimate");
      if (Math.abs(fit.slope - trueSlope(s)) <= fit.slopeSe) slopeCovered++;
      if (Math.abs(estimate.value - hiddenTruth(s).linearDensityKgPerM) <= estimate.uncertainty) muCovered++;
      relative.push(estimate.uncertainty / estimate.value);
    }
    const expected = withinOneT(TENSIONS.length * repeats - 2);
    relative.sort((a, b) => a - b);
    console.log(
      `coverage, ${repeats} per tension: slope ${percent(slopeCovered / SEEDS)} (t predicts ${percent(expected)}), ` +
        `mu ${percent(muCovered / SEEDS)}, median Δmu/mu ${(100 * (relative[SEEDS / 2] ?? Number.NaN)).toFixed(2)}%`,
    );
    // About four standard errors of the simulation itself (0.0075 each).
    expect(Math.abs(slopeCovered / SEEDS - expected)).toBeLessThan(0.03);
    expect(Math.abs(muCovered / SEEDS - expected)).toBeLessThan(0.03);
  }, 60_000);
});

describe.each([0.1, 1])("bias, sigma %f Hz", (sigmaHz) => {
  it("noise adds sigma squared to the intercept and leaves the slope unbiased", () => {
    const generator = { ...GENERATOR, sigmaHz };
    const repeats = 3;
    const intercepts: number[] = [];
    const ratios: number[] = [];
    for (let seed = 1; seed <= SEEDS; seed++) {
      const s = setup(seed);
      const fit = fitSession(s, repeats, generator);
      intercepts.push(fit.intercept);
      ratios.push(fit.slope / trueSlope(s));
    }
    const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
    const se = (v: number[]) => {
      const m = mean(v);
      return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - 1) / v.length);
    };
    console.log(
      `bias, sigma ${sigmaHz} Hz, 3 per tension: intercept ${mean(intercepts).toFixed(4)} ± ${se(intercepts).toFixed(4)} Hz² ` +
        `(sigma² = ${sigmaHz ** 2}), slope / true ${mean(ratios).toFixed(5)} ± ${se(ratios).toFixed(5)}`,
    );
    expect(Math.abs(mean(intercepts) - sigmaHz ** 2)).toBeLessThan(4 * se(intercepts));
    expect(Math.abs(mean(ratios) - 1)).toBeLessThan(4 * se(ratios));
  }, 60_000);
});
