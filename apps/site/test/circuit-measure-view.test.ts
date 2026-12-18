// The pure part of the circuit Measure mode (fit, intercept), its URL and its CSV.
import { describe, expect, it } from "vitest";
import { fitSet, interceptConsistentWithZero } from "../src/experiments/circuit/measure/analysis";
import { toCsv } from "../src/lib/measurement/circuit-csv";
import { addTrial, EMPTY_SESSION, hiddenTruth, type MeasureSetup } from "../src/lib/measurement/circuit-readings";
import { parseMeasureUrl, serializeMeasureUrl } from "../src/lib/measurement/circuit-url";

const setup: MeasureSetup = { seed: 11, noise: false };
const session = [2, 4, 6, 8, 10, 12].reduce((s, v) => addTrial(s, setup, v), EMPTY_SESSION);

describe("fitSet", () => {
  it("fits the current in milliamperes, and R = 1000 / slope", () => {
    const { fit, estimateOhm, y } = fitSet(session.trials);
    expect(fit.ok).toBe(true);
    expect(y[5]).toBeCloseTo((session.trials[5]?.currentA ?? Number.NaN) * 1000, 9);
    const trueOhm = hiddenTruth(setup).resistanceOhm;
    // Noise is off, so only the 1 mA rounding is left.
    expect(Math.abs((estimateOhm?.value ?? 0) / trueOhm - 1)).toBeLessThan(0.1);
  });
  it("says why a fit is impossible", () => {
    const { fit, estimateOhm } = fitSet(addTrial(EMPTY_SESSION, setup, 6).trials);
    expect(fit).toEqual({ ok: false, problem: "tooFewX" });
    expect(estimateOhm).toBeNull();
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

describe("the Measure URL", () => {
  it("round-trips the seed and the noise flag, and carries nothing that reveals R", () => {
    const query = serializeMeasureUrl({ seed: 123, noise: false });
    expect(query).toBe("?v=1&mode=measure&seed=123&noise=0");
    expect(parseMeasureUrl(query)).toEqual({ seed: 123, noise: false });
  });
  it("takes defaults from a link without a usable seed", () => {
    expect(parseMeasureUrl("?mode=measure&seed=abc&noise=x")).toEqual({ seed: undefined, noise: true });
    expect(parseMeasureUrl("?seed=99999999999").seed).toBeUndefined();
  });
});

describe("the CSV", () => {
  it("has comment lines, a header and one row per reading, and never the hidden value", () => {
    const text = toCsv(setup, session.trials);
    const lines = text.trim().split("\n");
    expect(lines.filter((l) => l.startsWith("# "))).toHaveLength(4);
    expect(lines).toHaveLength(4 + 1 + 6);
    expect(lines[4]).toBe("trial,set V (V),voltmeter V (V),ammeter I (mA)");
    expect(lines[5]).toMatch(/^1,2\.0,2\.00,\d+$/);
    const trueOhm = hiddenTruth(setup).resistanceOhm;
    expect(text).not.toMatch(new RegExp(`\\b${trueOhm}\\b`));
  });
});
