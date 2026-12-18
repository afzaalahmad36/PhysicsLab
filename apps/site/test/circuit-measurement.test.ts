// The circuit "find the resistance" task: hidden value, readings, session and fit.
import { solveCircuit } from "@physicslab/physics-engine";
import { describe, expect, it } from "vitest";
import { fitLine } from "../src/lib/measurement/fit";
import { pointsFor, resistanceFromFit } from "../src/lib/measurement/circuit-points";
import {
  addTrial,
  deleteTrial,
  EMPTY_SESSION,
  hiddenTruth,
  METERS,
  MYSTERY_RESISTANCE,
  parseVoltage,
  takeReading,
  type MeasureSetup,
} from "../src/lib/measurement/circuit-readings";

const setup = (changes: Partial<MeasureSetup> = {}): MeasureSetup => ({ seed: 7, noise: true, ...changes });

/** A seed whose hidden resistance is this one, so a hand example is exact. */
function seedFor(resistanceOhm: number): number {
  let seed = 1;
  while (hiddenTruth({ seed }).resistanceOhm !== resistanceOhm) seed++;
  return seed;
}

describe("the hidden resistance", () => {
  it("is drawn from the seed on the stated grid, and is repeatable", () => {
    expect(hiddenTruth({ seed: 5 })).toEqual(hiddenTruth({ seed: 5 }));
    const seen = new Set<number>();
    for (let seed = 1; seed <= 3000; seed++) {
      const { resistanceOhm } = hiddenTruth({ seed });
      expect(resistanceOhm).toBeGreaterThanOrEqual(MYSTERY_RESISTANCE.min);
      expect(resistanceOhm).toBeLessThanOrEqual(MYSTERY_RESISTANCE.max);
      expect(resistanceOhm % 5).toBe(0);
      seen.add(resistanceOhm);
    }
    expect(seen.size).toBe(199);
  });
});

describe("hand example: R = 200 ohm, noise off", () => {
  const s = setup({ seed: seedFor(200), noise: false });
  it("reads I = V / R to the nearest milliampere and V as set", () => {
    expect(takeReading(s, 6, 0)).toEqual({ setVoltageV: 6, voltageV: 6, currentA: 0.03 });
    expect(takeReading(s, 1, 0)).toEqual({ setVoltageV: 1, voltageV: 1, currentA: 0.005 });
    // 0.5 V gives 2.5 mA, which the 1 mA ammeter rounds.
    expect(takeReading(s, 0.5, 0).currentA).toBeCloseTo(0.003, 12);
  });
  it("fits R exactly from whole volts", () => {
    const readings = [2, 4, 6, 8, 10, 12].map((v) => takeReading(s, v, 0));
    const { x, y } = pointsFor(readings);
    const fit = fitLine(x, y);
    if (!fit.ok) throw new Error(fit.problem);
    expect(resistanceFromFit(fit)?.value).toBeCloseTo(200, 9);
    expect(fit.intercept).toBeCloseTo(0, 12);
  });
});

describe("readings", () => {
  it("take the true current from the engine when noise and rounding are off", () => {
    const s = setup({ noise: false });
    const exact = { ...METERS, ammeter: { ...METERS.ammeter, resolutionA: 0 } };
    const { resistanceOhm } = hiddenTruth(s);
    for (const v of [0.5, 3, 7.5, 12]) {
      const truth = solveCircuit({ layout: "single", sourceVoltageV: v, resistor1Ohm: resistanceOhm });
      expect(takeReading(s, v, 0, exact).currentA).toBeCloseTo(truth.totalCurrentA, 12);
    }
  });
  it("repeat for the same seed, voltage and attempt, and differ between attempts", () => {
    const s = setup();
    expect(takeReading(s, 6, 0)).toEqual(takeReading(s, 6, 0));
    const values = new Set([0, 1, 2, 3, 4, 5].map((attempt) => takeReading(s, 6, attempt).voltageV));
    expect(values.size).toBeGreaterThan(1);
  });
  it("do not depend on the order the voltages are taken in", () => {
    const s = setup();
    const a = [2, 5, 9].map((v) => takeReading(s, v, 0));
    const b = [9, 5, 2].map((v) => takeReading(s, v, 0)).reverse();
    expect(b).toEqual(a);
  });
  it("round the voltmeter to 0.01 V and the ammeter to 1 mA", () => {
    const s = setup({ seed: seedFor(130) });
    for (const v of [1, 4.5, 12]) {
      const r = takeReading(s, v, 0);
      expect(Math.abs(r.voltageV * 100 - Math.round(r.voltageV * 100))).toBeLessThan(1e-9);
      expect(Math.abs(r.currentA * 1000 - Math.round(r.currentA * 1000))).toBeLessThan(1e-9);
    }
  });
  it("are not clamped: a small current can read negative or zero, and never -0", () => {
    const s = setup({ seed: seedFor(1000) });
    const readings = Array.from({ length: 300 }, (_, attempt) => takeReading(s, 0.5, attempt).currentA);
    expect(readings.some((a) => a <= 0)).toBe(true);
    expect(readings.every((a) => !Object.is(a, -0))).toBe(true);
  });
});

describe("the voltage typed by a student", () => {
  it("is rounded to 0.5 V and refused outside 0.5 to 12 V or when unusable", () => {
    expect(parseVoltage("6")).toBe(6);
    expect(parseVoltage("6.2")).toBe(6);
    expect(parseVoltage(12)).toBe(12);
    for (const bad of ["", "abc", "0", 0, 12.5, -1, "NaN", "Infinity"]) expect(parseVoltage(bad)).toBeUndefined();
  });
});

describe("the session", () => {
  const s = setup();
  it("numbers trials, re-rolls repeats and does not allow a re-roll by deleting", () => {
    let session = addTrial(EMPTY_SESSION, s, 6);
    session = addTrial(session, s, 6);
    expect(session.trials.map((t) => t.number)).toEqual([1, 2]);
    expect(session.trials[0]).toMatchObject(takeReading(s, 6, 0));
    expect(session.trials[1]).toMatchObject(takeReading(s, 6, 1));
    const after = addTrial(deleteTrial(session, 2), s, 6);
    expect(after.trials.map((t) => t.number)).toEqual([1, 3]);
    expect(after.trials[1]).toMatchObject(takeReading(s, 6, 2));
  });
});

describe("the fit", () => {
  it("refuses fewer than three distinct voltages and gives no estimate for a flat line", () => {
    const s = setup({ noise: false });
    const two = [2, 4, 2].map((v) => takeReading(s, v, 0));
    const { x, y } = pointsFor(two);
    expect(fitLine(x, y)).toEqual({ ok: false, problem: "tooFewX" });
  });
  it("gives no resistance when the slope is not positive", () => {
    expect(
      resistanceFromFit({ ok: true, n: 3, slope: -1, intercept: 0, slopeSe: 0.1, interceptSe: 0, r2: 1, residuals: [] }),
    ).toBeNull();
  });
});
