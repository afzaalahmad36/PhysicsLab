// The waves "find the mass per metre" adapter: hidden value, readings, fit, CSV, URL and the formulas.
import { describe, expect, it } from "vitest";
import { fitLine, type LineFit } from "../src/lib/measurement/fit";
import { toCsv } from "../src/lib/measurement/waves-csv";
import { densityFromFit, pointsFor } from "../src/lib/measurement/waves-points";
import {
  addTrial,
  deleteTrial,
  EMPTY_SESSION,
  GENERATOR,
  hiddenTruth,
  MYSTERY_DENSITY,
  parseTension,
  takeReading,
  trueFrequencyHz,
  type MeasureSetup,
} from "../src/lib/measurement/waves-readings";
import { parseMeasureUrl, serializeMeasureUrl } from "../src/lib/measurement/waves-url";

const setup = (changes: Partial<MeasureSetup> = {}): MeasureSetup => ({
  seed: 7,
  noise: true,
  lengthM: 1,
  harmonic: 1,
  ...changes,
});
/** Eight tensions spread over the sensor's range. */
const TENSIONS = [2, 8.9, 15.7, 22.6, 29.4, 36.3, 43.1, 50];
const UNROUNDED = { sigmaHz: GENERATOR.sigmaHz, resolutionHz: 0 };

function fit(s: MeasureSetup, generator = GENERATOR): LineFit {
  const { x, y } = pointsFor(TENSIONS.map((tension) => takeReading(s, tension, 0, generator)));
  const result = fitLine(x, y);
  if (!result.ok) throw new Error(result.problem);
  return result;
}

const muOf = (line: LineFit, s: MeasureSetup) => densityFromFit(line, s.lengthM, s.harmonic)?.value ?? Number.NaN;

describe("the hidden mass per metre", () => {
  it("is drawn from the seed on the stated grid, and is repeatable", () => {
    expect(hiddenTruth({ seed: 5 })).toEqual(hiddenTruth({ seed: 5 }));
    const seen = new Set<number>();
    for (let seed = 1; seed <= 300; seed++) {
      const { linearDensityKgPerM: mu } = hiddenTruth({ seed });
      expect(mu).toBeGreaterThanOrEqual(MYSTERY_DENSITY.min);
      expect(mu).toBeLessThanOrEqual(MYSTERY_DENSITY.max);
      expect(Math.abs(mu / 0.0005 - Math.round(mu / 0.0005))).toBeLessThan(1e-9);
      seen.add(mu);
    }
    expect(seen.size).toBeGreaterThan(40);
  });
});

describe("readings", () => {
  it("match the hand example: L = 1, n = 1, mu = 0.02, T = 20 gives 15.8114 Hz", () => {
    // Pick the seed whose hidden density is 0.02, by search, so the example is exact.
    let seed = 1;
    while (hiddenTruth({ seed }).linearDensityKgPerM !== 0.02) seed++;
    expect(trueFrequencyHz(setup({ seed }), 20)).toBeCloseTo(15.8114, 4);
    expect(takeReading(setup({ seed, noise: false }), 20, 0).frequencyHz).toBeCloseTo(15.81, 2);
  });

  it("are repeatable, differ between attempts, and are rounded to 0.01 Hz", () => {
    const s = setup();
    expect(takeReading(s, 20, 0)).toEqual(takeReading(s, 20, 0));
    expect(takeReading(s, 20, 0).frequencyHz).not.toBe(takeReading(s, 20, 1).frequencyHz);
    for (let a = 0; a < 20; a++) {
      const f = takeReading(s, 20, a).frequencyHz;
      expect(Math.abs(f * 100 - Math.round(f * 100))).toBeLessThan(1e-6);
    }
  });

  it("do not depend on the order of the tensions", () => {
    const s = setup();
    const a = [8, 20, 40].map((t) => takeReading(s, t, 0));
    const b = [40, 20, 8].map((t) => takeReading(s, t, 0)).reverse();
    expect(a).toEqual(b);
  });

  it("scale with the harmonic and fall with length", () => {
    const base = trueFrequencyHz(setup({ noise: false }), 20);
    expect(trueFrequencyHz(setup({ harmonic: 3 }), 20)).toBeCloseTo(3 * base, 9);
    expect(trueFrequencyHz(setup({ lengthM: 2 }), 20)).toBeCloseTo(base / 2, 9);
  });

  it("rise as the square root of the tension", () => {
    expect(trueFrequencyHz(setup(), 40) / trueFrequencyHz(setup(), 10)).toBeCloseTo(2, 9);
  });

  it("accept only tensions on the sensor's scale", () => {
    expect(parseTension("20.04")).toBe(20);
    expect(parseTension("1")).toBeUndefined();
    expect(parseTension("51")).toBeUndefined();
    expect(parseTension("")).toBeUndefined();
    expect(parseTension("x")).toBeUndefined();
  });
});

describe("the fit", () => {
  it("recovers mu exactly without noise or rounding, for every harmonic and length", () => {
    for (const harmonic of [1, 2, 3, 4]) {
      for (const lengthM of [0.5, 1, 1.37, 2]) {
        for (let seed = 1; seed <= 30; seed++) {
          const s = setup({ seed, noise: false, harmonic, lengthM });
          const line = fit(s, UNROUNDED);
          const mu = muOf(line, s);
          expect(Math.abs(mu / hiddenTruth(s).linearDensityKgPerM - 1)).toBeLessThan(1e-12);
          // The line passes through the origin.
          expect(Math.abs(line.intercept)).toBeLessThan(1e-9);
        }
      }
    }
  });

  it("with the generator's 0.01 Hz rounding, mu is within 1% for all 81 densities", () => {
    let worst = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const s = setup({ seed, noise: false });
      worst = Math.max(worst, Math.abs(muOf(fit(s), s) / hiddenTruth(s).linearDensityKgPerM - 1));
    }
    console.log(`noise off, rounded: worst error in mu ${(100 * worst).toFixed(3)}%`);
    expect(worst).toBeLessThan(0.01);
  });

  it("matches the hand example: slope 12.5 with error 0.125 gives mu 0.0200 and 0.0002", () => {
    const estimate = densityFromFit(
      { ok: true, n: 8, slope: 12.5, intercept: 0, slopeSe: 0.125, interceptSe: 0, r2: 1, residuals: [] },
      1,
      1,
    );
    expect(estimate?.value).toBeCloseTo(0.02, 12);
    expect(estimate?.uncertainty).toBeCloseTo(0.0002, 12);
  });

  it("gives no estimate for a slope that is not positive", () => {
    const flat = { ok: true as const, n: 3, slope: 0, intercept: 1, slopeSe: 1, interceptSe: 1, r2: 0, residuals: [] };
    expect(densityFromFit(flat, 1, 1)).toBeNull();
  });
});

describe("the session", () => {
  it("numbers trials, repeats give new readings, and deleting keeps numbers", () => {
    const s = setup();
    let session = addTrial(EMPTY_SESSION, s, 20);
    session = addTrial(session, s, 20);
    session = addTrial(session, s, 30);
    expect(session.trials.map((t) => t.number)).toEqual([1, 2, 3]);
    expect(session.trials[0]?.frequencyHz).not.toBe(session.trials[1]?.frequencyHz);
    expect(deleteTrial(session, 2).trials.map((t) => t.number)).toEqual([1, 3]);
  });
});

describe("CSV and URL", () => {
  it("writes the readings and never the hidden value", () => {
    const s = setup({ seed: 4242 });
    const session = addTrial(addTrial(EMPTY_SESSION, s, 20), s, 30);
    const csv = toCsv(s, session.trials);
    expect(csv).toContain("# Random seed: 4242");
    expect(csv).toContain("trial,tension (N),length (m),harmonic,frequency (Hz),frequency squared (Hz^2)");
    expect(csv.split("\n").filter((line) => /^\d/.test(line))).toHaveLength(2);
    const mu = hiddenTruth(s).linearDensityKgPerM;
    expect(csv).not.toContain(String(mu));
    expect(csv).not.toMatch(/true|hidden|reveal/i);
  });

  it("round-trips and ignores junk", () => {
    const s = setup({ seed: 99, noise: false, lengthM: 1.25, harmonic: 3 });
    expect(parseMeasureUrl(serializeMeasureUrl(s))).toEqual(s);
    expect(serializeMeasureUrl(s)).not.toContain(String(hiddenTruth(s).linearDensityKgPerM));
    const junk = parseMeasureUrl("?seed=abc&length=99&n=zzz&noise=maybe");
    expect(junk).toEqual({ seed: undefined, noise: true, lengthM: 2, harmonic: 1 });
  });
});
