// The pure part of the waves Measure mode: fitting a session and judging the intercept.
import { describe, expect, it } from "vitest";
import { fitSet, interceptConsistentWithZero } from "../src/experiments/waves/measure/analysis";
import { wavesMeasureT } from "../src/lib/i18n/waves-measure";
import { addTrial, EMPTY_SESSION, hiddenTruth, type MeasureSetup } from "../src/lib/measurement/waves-readings";

const setup: MeasureSetup = { seed: 11, noise: false, lengthM: 1.2, harmonic: 2 };

describe("fitSet", () => {
  it("fits f² against T and gives mu from the length and the harmonic", () => {
    const session = [4, 12, 20, 28, 36, 44].reduce((s, t) => addTrial(s, setup, t), EMPTY_SESSION);
    const { fit, estimate } = fitSet(session.trials, setup);
    expect(fit.ok).toBe(true);
    const mu = hiddenTruth(setup).linearDensityKgPerM;
    expect(Math.abs((estimate?.value ?? 0) / mu - 1)).toBeLessThan(0.01);
  });

  it("says why a fit is impossible", () => {
    const one = addTrial(EMPTY_SESSION, setup, 10);
    const { fit, estimate } = fitSet(one.trials, setup);
    expect(fit).toEqual({ ok: false, problem: "tooFewX" });
    expect(estimate).toBeNull();
    expect(wavesMeasureT("fit.problem.tooFewX")).toContain("3 or more");
  });
});

describe("interceptConsistentWithZero", () => {
  const base = { ok: true as const, n: 8, slope: 1, slopeSe: 0.1, r2: 1, residuals: [] };
  it("is true within two standard errors and false beyond", () => {
    expect(interceptConsistentWithZero({ ...base, intercept: 0.19, interceptSe: 0.1 })).toBe(true);
    expect(interceptConsistentWithZero({ ...base, intercept: -0.2, interceptSe: 0.1 })).toBe(true);
    expect(interceptConsistentWithZero({ ...base, intercept: 0.21, interceptSe: 0.1 })).toBe(false);
  });
});
