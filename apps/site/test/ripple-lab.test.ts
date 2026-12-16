import { describe, expect, it } from "vitest";
import { DEFAULT_PARAMS, parseParams, TANK } from "../src/experiments/ripple/definition";
import { COLUMNS, computeField, paintPattern, paintRipples, ROWS } from "../src/experiments/ripple/field";
import { probeKind, resultText, resultTiles } from "../src/experiments/ripple/results";
import { runRipple } from "../src/experiments/ripple/run";
import { DEFAULT_STATE, parseUrlState, serializeUrlState } from "../src/experiments/ripple/url-state";

/** The hand example of docs/validation/ripple.md. */
const example = parseParams({ probeXCm: 5, probeYCm: 7.5 });

describe("ripple tank URL state", () => {
  it("round-trips, and clamps what a link says", () => {
    const state = { params: parseParams({ separationCm: 6, phaseDeg: 180 }), mode: "pattern" as const };
    expect(parseUrlState(serializeUrlState(state))).toEqual({ ...state, versionMismatch: false });
    const odd = parseUrlState("?separationCm=999&wavelengthCm=abc&mode=nope&v=9");
    expect(odd.params.separationCm).toBe(20);
    expect(odd.params.wavelengthCm).toBe(2);
    expect(odd.mode).toBe("ripples");
    expect(odd.versionMismatch).toBe(true);
    expect(parseUrlState("")).toEqual({ ...DEFAULT_STATE, versionMismatch: false });
  });
});

describe("ripple tank run and results", () => {
  it("reports the hand example as a nodal point, in SI from the controls", () => {
    const run = runRipple(example);
    expect(run.wave.separationM).toBe(0.1);
    expect(run.speedMps).toBeCloseTo(0.02, 12);
    expect(run.probe.phaseDifferenceCycles).toBeCloseTo(-2.5, 10);
    expect(resultTiles(run).map(([, value]) => value)).toEqual(["-5.00 cm", "-2.50", "10"]);
    expect(resultText(run)).toContain("arrive opposite");
    expect(run.t[run.t.length - 1]).toBeCloseTo(run.durationS, 12);
  });
  it("names a maximum, a minimum and what is between", () => {
    expect(probeKind(0)).toBe("maximum");
    expect(probeKind(-2.97)).toBe("maximum");
    expect(probeKind(-2.5)).toBe("minimum");
    expect(probeKind(1.46)).toBe("minimum");
    expect(probeKind(1.25)).toBe("between");
  });
});

describe("ripple tank field grid", () => {
  const field = computeField(runRipple(DEFAULT_PARAMS).wave);
  it("has square cells and is mirrored for sources in phase", () => {
    expect((TANK.xMaxCm - TANK.xMinCm) / COLUMNS).toBe((TANK.yMaxCm - TANK.yMinCm) / ROWS);
    for (const [column, row] of [
      [3, 5],
      [40, 90],
      [79, 119],
    ] as const) {
      expect(field.meanSquareM2[row * COLUMNS + column]).toBeCloseTo(
        field.meanSquareM2[row * COLUMNS + (COLUMNS - 1 - column)] ?? 0,
        12,
      );
    }
  });
  it("paints every cell opaque, and dark where the water is still", () => {
    const pixels = new Uint8ClampedArray(COLUMNS * ROWS * 4);
    paintRipples(pixels, field, 1, 0.001);
    expect(pixels.filter((_, i) => i % 4 === 3).every((alpha) => alpha === 255)).toBe(true);
    const still = computeField({ ...runRipple(DEFAULT_PARAMS).wave, amplitudeM: 0 });
    paintPattern(pixels, still, 0.001);
    expect([...pixels.slice(0, 4)]).toEqual([11, 21, 48, 255]);
  });
});
