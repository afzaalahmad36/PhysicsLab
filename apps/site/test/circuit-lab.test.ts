import { describe, expect, it } from "vitest";
import { DEFAULT_PARAMS, MODES, parseParams, SWEEP_VOLTAGES_V } from "../src/experiments/circuit/definition";
import { amperes, ohms, resultText, resultTiles, sig, slopeText, volts, watts } from "../src/experiments/circuit/results";
import { circuitOf, runCircuit } from "../src/experiments/circuit/run";
import { DEFAULT_STATE, parseUrlState, serializeUrlState } from "../src/experiments/circuit/url-state";

/** The hand example of docs/validation/circuit.md: 6 V, 20 Ω and 30 Ω. */
const example = parseParams({});

describe("circuit URL state", () => {
  it("starts at the hand example, in series", () => {
    expect(DEFAULT_PARAMS).toEqual({ sourceVoltageV: 6, resistor1Ohm: 20, resistor2Ohm: 30 });
    expect(DEFAULT_STATE.mode).toBe("series");
  });
  it("round-trips, and clamps what a link says", () => {
    const state = { params: parseParams({ sourceVoltageV: 9, resistor1Ohm: 47 }), mode: "parallel" as const };
    expect(parseUrlState(serializeUrlState(state))).toEqual({ ...state, versionMismatch: false, measuring: false });
    const odd = parseUrlState("?sourceVoltageV=999&resistor1Ohm=abc&resistor2Ohm=-5&mode=nope&v=9");
    expect(odd.params).toEqual({ sourceVoltageV: 12, resistor1Ohm: 20, resistor2Ohm: 10 });
    expect(odd.mode).toBe("series");
    expect(odd.versionMismatch).toBe(true);
    expect(parseUrlState("")).toEqual({ ...DEFAULT_STATE, versionMismatch: false, measuring: false });
  });
  it("knows Measure mode and keeps the layout for the way back", () => {
    const url = parseUrlState("?mode=measure&resistor1Ohm=50");
    expect(url.measuring).toBe(true);
    expect(url.mode).toBe("series");
    expect(parseUrlState("?mode=parallel").measuring).toBe(false);
  });
  it("knows every layout", () => {
    for (const mode of MODES) expect(parseUrlState(`?mode=${mode}`).mode).toBe(mode);
  });
});

describe("circuit run and results", () => {
  it("series: the hand example in the units the student sees", () => {
    const run = runCircuit(example, "series");
    expect(resultTiles(run).map(([, value]) => value)).toEqual(["50.0 Ω", "0.120 A", "0.720 W"]);
    const text = resultText(run);
    expect(text).toContain("0.120 A");
    expect(text).toContain("2.40 V across R₁ and 3.60 V across R₂");
  });
  it("parallel: 12 Ω, 0.500 A as 0.300 A and 0.200 A, 3.00 W", () => {
    const run = runCircuit(example, "parallel");
    expect(resultTiles(run).map(([, value]) => value)).toEqual(["12.0 Ω", "0.500 A", "3.00 W"]);
    expect(resultText(run)).toContain("0.300 A and 0.200 A");
  });
  it("single: ignores the second resistor", () => {
    const a = runCircuit(example, "single");
    const b = runCircuit({ ...example, resistor2Ohm: 999 }, "single");
    expect(resultTiles(a).map(([, value]) => value)).toEqual(["20.0 Ω", "0.300 A", "1.80 W"]);
    expect(resultText(a)).toBe(resultText(b));
    expect(a.solution.resistors).toHaveLength(1);
  });
  it("says so at 0 V, and gives no slope claim a student could misread", () => {
    const run = runCircuit({ ...example, sourceVoltageV: 0 }, "series");
    expect(resultText(run)).toContain("0 V");
    expect(resultTiles(run).map(([, value]) => value)).toEqual(["50.0 Ω", "0 A", "0 W"]);
  });
  it("converts SI for the circuit it hands the engine", () => {
    expect(circuitOf(example, "parallel")).toEqual({
      layout: "parallel",
      sourceVoltageV: 6,
      resistor1Ohm: 20,
      resistor2Ohm: 30,
    });
  });
});

describe("number text", () => {
  it("keeps three significant figures and uses milli below 0.1", () => {
    expect([0.12, 0.3, 1.2, 12, 0.0123].map(sig)).toEqual(["0.120", "0.300", "1.20", "12.0", "0.0123"]);
    expect(amperes(0.012)).toBe("12.0 mA");
    expect(amperes(0.5)).toBe("0.500 A");
    expect(amperes(0)).toBe("0 A");
    expect(watts(0.0072)).toBe("7.20 mW");
    expect(watts(3)).toBe("3.00 W");
    expect(volts(2.4)).toBe("2.40 V");
    expect(ohms(12)).toBe("12.0 Ω");
    expect(ohms(470)).toBe("470 Ω");
  });
});

describe("circuit sweep (the graph)", () => {
  it("runs from 0 to 12 V in 1 V steps, and the slope of V against I is the total resistance", () => {
    expect(SWEEP_VOLTAGES_V).toHaveLength(13);
    for (const mode of MODES) {
      const run = runCircuit(example, mode);
      const last = run.sweepVoltageV.length - 1;
      expect(run.sweepVoltageV[0]).toBe(0);
      expect(run.sweepCurrentA[0]).toBe(0);
      const slope = (run.sweepVoltageV[last] ?? 0) / (run.sweepCurrentA[last] ?? 1);
      expect(slope).toBeCloseTo(run.solution.totalResistanceOhm, 9);
      for (let i = 1; i <= last; i++) {
        expect(run.sweepCurrentA[i] as number).toBeGreaterThan(run.sweepCurrentA[i - 1] as number);
      }
      expect(slopeText(run)).toContain(ohms(run.solution.totalResistanceOhm));
    }
  });
});
