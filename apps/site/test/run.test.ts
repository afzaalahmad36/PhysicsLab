// Engine integration: UI parameters (degrees) to trace and results.
import { projectileModel } from "@physicslab/physics-engine";
import { describe, expect, it } from "vitest";
import {
  DEFAULT_PARAMS,
  PARAM_NAMES,
  PARAM_SPECS,
  type Params,
} from "../src/experiments/projectile/definition";
import { runProjectile, toEngineParams } from "../src/experiments/projectile/run";
import { sampleAt } from "../src/lib/playback/sample";

const lastOf = (values: Float64Array) => values[values.length - 1] as number;

/** Every combination of each parameter at its minimum, default and maximum. */
const CORNERS = PARAM_NAMES.reduce<Params[]>(
  (sets, name) => {
    const { min, max, defaultValue } = PARAM_SPECS[name];
    return sets.flatMap((set) =>
      [min, defaultValue, max].map((value) => ({ ...set, [name]: value })),
    );
  },
  [DEFAULT_PARAMS],
);

describe("runProjectile", () => {
  it("converts degrees to radians", () => {
    expect(toEngineParams(DEFAULT_PARAMS).angleRad).toBeCloseTo(Math.PI / 4, 15);
  });

  it("gives the known results for the default launch", () => {
    const { results } = runProjectile(DEFAULT_PARAMS);
    expect(results.rangeM).toBeCloseTo(625 / 9.81, 10);
    expect(results.flightTimeS).toBeCloseTo((2 * 25 * Math.SQRT1_2) / 9.81, 10);
    expect(results.maxHeightM).toBeCloseTo(625 / (4 * 9.81), 10);
    expect(results.impactSpeedMps).toBeCloseTo(25, 10);
    expect(results.impactAngleDeg).toBeCloseTo(45, 10);
  });

  it.each(CORNERS)("lands with a consistent trace: %o", (params) => {
    const run = runProjectile(params);
    expect(run.durationS).toBe(lastOf(run.t));
    expect(run.durationS).toBeCloseTo(run.results.flightTimeS, 8);
    expect(lastOf(run.xM)).toBeCloseTo(run.results.rangeM, 6);
    expect(lastOf(run.yM)).toBe(0);
    expect(run.t.length).toBeLessThanOrEqual(503);
    if (run.results.flightTimeS > 0) expect(run.t.length).toBeGreaterThanOrEqual(501);
    expect(run.t.every((value, i) => i === 0 || value > (run.t[i - 1] as number))).toBe(true);
  });

  it("handles a flight of zero length", () => {
    const run = runProjectile({ ...DEFAULT_PARAMS, angleDeg: 0 });
    expect(run.t).toHaveLength(1);
    expect(run.durationS).toBe(0);
    expect(run.results).toMatchObject({ rangeM: 0, flightTimeS: 0, maxHeightM: 0 });
  });

  it("interpolated playback stays close to the exact path", () => {
    const run = runProjectile(DEFAULT_PARAMS);
    const engineParams = toEngineParams(DEFAULT_PARAMS);
    for (const fraction of [0.1234, 0.5, 0.8765]) {
      const timeS = fraction * run.durationS;
      const exact = projectileModel.analytical?.(engineParams, timeS);
      expect(sampleAt(run.t, run.xM, timeS)).toBeCloseTo(exact?.xM ?? NaN, 8);
      // Linear interpolation of a parabola is off by at most g·dt²/8.
      expect(sampleAt(run.t, run.yM, timeS)).toBeCloseTo(exact?.yM ?? NaN, 3);
    }
  });
});
