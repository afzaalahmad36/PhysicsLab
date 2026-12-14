import { describe, expect, it } from "vitest";
import { stringWaveSpeedMps } from "@physicslab/physics-engine";
import { CONTROLS, DEFAULT_PARAMS, MODES, PARAM_NAMES, PARAM_SPECS, parseParams, PERIODS } from "../src/experiments/waves/definition";
import { resultText, resultTiles, slopeText, steep } from "../src/experiments/waves/results";
import { runWaves } from "../src/experiments/waves/run";
import { DEFAULT_STATE, parseUrlState, serializeUrlState } from "../src/experiments/waves/url-state";
import { wavesT } from "../src/lib/i18n/waves";

describe("waves parameters", () => {
  it("clamps, rounds the harmonic and falls back to defaults", () => {
    const p = parseParams({ tensionN: "1e9", linearDensityKgPerM: "-3", harmonic: "2.6", frequencyHz: "abc" });
    expect(p.tensionN).toBe(PARAM_SPECS.tensionN.max);
    expect(p.linearDensityKgPerM).toBe(PARAM_SPECS.linearDensityKgPerM.min);
    expect(p.harmonic).toBe(3);
    expect(p.frequencyHz).toBe(PARAM_SPECS.frequencyHz.defaultValue);
  });
  it("only offers controls that exist", () => {
    for (const mode of MODES) for (const name of CONTROLS[mode]) expect(PARAM_NAMES).toContain(name);
  });
});

describe("waves URL state", () => {
  it("round-trips every value", () => {
    const state = { params: parseParams({ tensionN: 25, lengthM: 3.5, harmonic: 4 }), mode: "standing" as const, components: true };
    const parsed = parseUrlState(serializeUrlState(state));
    expect(parsed).toMatchObject(state);
    expect(parsed.versionMismatch).toBe(false);
  });
  it("ignores junk and flags another version", () => {
    expect(parseUrlState("?mode=zzz&tensionN=%3Cscript%3E&x=1").mode).toBe("travelling");
    expect(parseUrlState("?v=99").versionMismatch).toBe(true);
    expect(parseUrlState("").params).toEqual(DEFAULT_STATE.params);
  });
});

describe("a waves run", () => {
  it("travelling: v = fλ and the graph holds four periods", () => {
    const run = runWaves("travelling", DEFAULT_PARAMS);
    expect(run.speedMps).toBeCloseTo(stringWaveSpeedMps(10, 0.4), 12);
    expect(run.wavelengthM * run.frequencyHz).toBeCloseTo(run.speedMps, 12);
    expect(run.durationS).toBeCloseTo(PERIODS * run.periodS, 12);
    expect(run.yM).toHaveLength(run.t.length);
    // At t = 0 the probe (x = 1 m) sees A sin(2π x / λ), with λ = 5 m.
    expect(run.yM[0]).toBeCloseTo(0.1 * Math.sin((2 * Math.PI * 1) / 5), 12);
  });
  it("standing: f = n f1 and the probe stays on the string", () => {
    const params = parseParams({ harmonic: 3, lengthM: 2, probeM: 10 });
    const run = runWaves("standing", params);
    expect(run.frequencyHz).toBeCloseTo(3 * run.fundamentalHz, 12);
    expect(run.wavelengthM).toBeCloseTo((2 * 2) / 3, 12);
    expect(run.probeM).toBe(2);
    // The end of the string does not move.
    expect(Math.max(...run.yM.map(Math.abs))).toBeLessThan(1e-12);
  });
  it("is deterministic", () => {
    expect(runWaves("standing", DEFAULT_PARAMS)).toEqual(runWaves("standing", DEFAULT_PARAMS));
  });
});

describe("waves results", () => {
  it("states speed, wavelength and frequency with units", () => {
    const run = runWaves("travelling", DEFAULT_PARAMS);
    expect(resultTiles(run).map(([, v]) => v)).toEqual(["5.000 m/s", "5.000 m", "1.000 Hz"]);
    expect(resultText(run)).toContain("Wave speed 5.000 m/s");
  });
  it("counts nodes and antinodes", () => {
    const text = resultText(runWaves("standing", parseParams({ harmonic: 3 })));
    expect(text).toContain("3 antinodes and 4 nodes");
  });
  it("warns only when the string is steep", () => {
    expect(steep(runWaves("travelling", DEFAULT_PARAMS))).toBe(false);
    expect(slopeText(runWaves("travelling", DEFAULT_PARAMS))).toBe("");
    const steepRun = runWaves("travelling", parseParams({ amplitudeM: 0.3, frequencyHz: 3, tensionN: 1, linearDensityKgPerM: 2 }));
    expect(steep(steepRun)).toBe(true);
    expect(slopeText(steepRun)).toContain("nearly flat");
  });
  it("has every string the lab uses", () => {
    expect(wavesT("mode.standing")).toBe("Standing wave");
  });
});
