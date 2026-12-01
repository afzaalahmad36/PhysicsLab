// Statistics against the hand-computed examples in docs/validation/measurement.md.
import { describe, expect, it } from "vitest";
import { fitLine, gravityFromFit, speedFromFit, type LineFit } from "../src/lib/measurement/fit";
import { summarise } from "../src/lib/measurement/stats";

function fitted(x: number[], y: number[]): LineFit {
  const result = fitLine(x, y);
  if (!result.ok) throw new Error(result.problem);
  return result;
}

describe("repeated readings", () => {
  it("matches the hand example", () => {
    const summary = summarise([1.9, 2.1, 2.0, 2.2, 1.8]);
    expect(summary?.n).toBe(5);
    expect(summary?.mean).toBeCloseTo(2.0, 12);
    expect(summary?.sd).toBeCloseTo(0.158114, 6);
    expect(summary?.standardError).toBeCloseTo(0.070711, 6);
    expect(summary?.halfRange).toBeCloseTo(0.2, 12);
  });

  it("gives no spread for a single reading, and zero spread for equal ones", () => {
    expect(summarise([3])).toEqual({ n: 1, mean: 3, sd: null, standardError: null, halfRange: 0 });
    expect(summarise([3, 3, 3])).toMatchObject({ sd: 0, standardError: 0, halfRange: 0 });
  });

  it("returns null instead of NaN", () => {
    expect(summarise([])).toBeNull();
    expect(summarise([1, Number.NaN])).toBeNull();
    expect(summarise([1, Number.POSITIVE_INFINITY])).toBeNull();
  });
});

describe("least-squares line", () => {
  it("matches the hand example", () => {
    const fit = fitted([1, 2, 3, 4, 5], [2, 4, 5, 4, 5]);
    expect(fit.slope).toBeCloseTo(0.6, 12);
    expect(fit.intercept).toBeCloseTo(2.2, 12);
    expect(fit.slopeSe).toBeCloseTo(0.282843, 6);
    expect(fit.interceptSe).toBeCloseTo(0.938083, 6);
    expect(fit.r2).toBeCloseTo(0.6, 12);
    [-0.8, 0.6, 1.0, -0.6, -0.2].forEach((r, i) => expect(fit.residuals[i]).toBeCloseTo(r, 12));
  });

  it("recovers an exact line with no uncertainty", () => {
    const fit = fitted([10, 20, 30, 40], [25, 45, 65, 85]);
    expect(fit.slope).toBeCloseTo(2, 12);
    expect(fit.intercept).toBeCloseTo(5, 12);
    expect(fit.slopeSe).toBeCloseTo(0, 12);
    expect(fit.r2).toBeCloseTo(1, 12);
  });

  it("accepts repeated x values when at least three differ", () => {
    expect(fitLine([1, 1, 2, 2, 3], [1, 2, 3, 4, 5]).ok).toBe(true);
  });

  it.each([
    ["mismatched", [1, 2, 3], [1, 2]],
    ["tooFewX", [], []],
    ["tooFewX", [1, 2], [1, 2]],
    ["tooFewX", [5, 5, 5, 5], [1, 2, 3, 4]],
    ["tooFewX", [1, 1, 2, 2], [1, 2, 3, 4]],
    ["noYVariation", [1, 2, 3], [7, 7, 7]],
    ["notFinite", [1, 2, Number.NaN], [1, 2, 3]],
    ["notFinite", [1, 2, 3], [1, 2, Number.POSITIVE_INFINITY]],
  ])("refuses degenerate input: %s %j %j", (problem, x, y) => {
    expect(fitLine(x, y)).toEqual({ ok: false, problem });
  });

  it("never returns a non-finite number from a fit", () => {
    const fit = fitted([1, 2, 3], [1, 1, 1 + 1e-12]);
    for (const value of [fit.slope, fit.intercept, fit.slopeSe, fit.interceptSe, fit.r2]) {
      expect(Number.isFinite(value)).toBe(true);
    }
  });
});

describe("derived quantities", () => {
  const fit = (slope: number, slopeSe: number): LineFit => ({
    ok: true,
    n: 8,
    slope,
    intercept: 0,
    slopeSe,
    interceptSe: 0,
    r2: 1,
    residuals: [],
  });

  it("g = 2/m with Δg = g·Δm/m, as in the hand example", () => {
    const g = gravityFromFit(fit(0.2041, 0.0063));
    expect(g?.value).toBeCloseTo(9.799, 3);
    expect(g?.uncertainty).toBeCloseTo(0.302, 3);
  });

  it("u = 1/m with Δu = u·Δm/m", () => {
    const u = speedFromFit(fit(0.1, 0.002));
    expect(u?.value).toBeCloseTo(10, 12);
    expect(u?.uncertainty).toBeCloseTo(0.2, 12);
  });

  it.each([0, -0.2])("gives no value for a slope of %s", (slope) => {
    expect(gravityFromFit(fit(slope, 0.1))).toBeNull();
    expect(speedFromFit(fit(slope, 0.1))).toBeNull();
  });
});
