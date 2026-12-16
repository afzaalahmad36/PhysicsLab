// The pure part of the ripple tank Measure mode: fitting a session and judging the intercept.
import { describe, expect, it } from "vitest";
import { fitSet, interceptConsistentWithZero } from "../src/experiments/ripple/measure/analysis";
import { addTrial, EMPTY_SESSION, hiddenTruth, type MeasureSetup } from "../src/lib/measurement/ripple-readings";

const setup: MeasureSetup = { seed: 11, noise: false, separationM: 0.1, distanceM: 0.2 };

describe("fitSet", () => {
  it("fits the path difference in centimetres, whose slope is the wavelength", () => {
    const session = [-2, -1, 0, 1, 2].reduce((s, m) => addTrial(s, setup, m), EMPTY_SESSION);
    const { fit, estimateCm, y } = fitSet(session.trials);
    expect(fit.ok).toBe(true);
    const trueCm = 100 * hiddenTruth(setup).wavelengthM;
    expect(y[4]).toBeCloseTo(2 * trueCm, 1);
    expect(Math.abs((estimateCm?.value ?? 0) / trueCm - 1)).toBeLessThan(0.02);
  });

  it("says why a fit is impossible", () => {
    const { fit, estimateCm } = fitSet(addTrial(EMPTY_SESSION, setup, 1).trials);
    expect(fit).toEqual({ ok: false, problem: "tooFewX" });
    expect(estimateCm).toBeNull();
  });
});

describe("interceptConsistentWithZero", () => {
  const base = { ok: true as const, n: 5, slope: 1, slopeSe: 0.1, r2: 1, residuals: [] };
  it("is true within two standard errors, or for rounding residue, and false beyond", () => {
    expect(interceptConsistentWithZero({ ...base, intercept: -0.2, interceptSe: 0.1 })).toBe(true);
    expect(interceptConsistentWithZero({ ...base, intercept: 1e-15, interceptSe: 0 })).toBe(true);
    expect(interceptConsistentWithZero({ ...base, intercept: 0.21, interceptSe: 0.1 })).toBe(false);
  });
});
