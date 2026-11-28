// PLAN §10 "Analytical agreement".
import { describe, expect, it } from "vitest";
import {
  projectileFlightTimeS,
  projectileModel,
  projectileRangeM,
  simulate,
  type ProjectileParams,
} from "../src";
import { channel, DEFAULT_PARAMS, DEG, landing } from "./helpers";

const CASES: ProjectileParams[] = [
  DEFAULT_PARAMS,
  { speedMps: 25, angleRad: 30 * DEG, gravityMps2: 9.81, heightM: 10 },
  { speedMps: 100, angleRad: 80 * DEG, gravityMps2: 1, heightM: 100 },
  { speedMps: 1, angleRad: 5 * DEG, gravityMps2: 25, heightM: 0 },
  { speedMps: 20, angleRad: 0, gravityMps2: 9.81, heightM: 45 },
];

const relativeError = (actual: number, expected: number) =>
  Math.abs(actual - expected) / Math.abs(expected);

describe("closed-form values", () => {
  it("default projectile: R = u²/g and T = 2u sin45°/g", () => {
    expect(projectileRangeM(DEFAULT_PARAMS)).toBeCloseTo((25 * 25) / 9.81, 10);
    expect(projectileFlightTimeS(DEFAULT_PARAMS)).toBeCloseTo((2 * 25 * Math.SQRT1_2) / 9.81, 10);
  });
});

describe("RK4 against the closed form", () => {
  it("position error is below 1e-6 m at every sample with dt = 1e-3 s", () => {
    for (const params of CASES.slice(0, 2)) {
      const trace = simulate(projectileModel, params, { solver: "rk4", dt: 1e-3, tMax: 60 });
      const xM = channel(trace, "xM");
      const yM = channel(trace, "yM");
      let worst = 0;
      trace.t.forEach((t, i) => {
        const exact = projectileModel.analytical?.(params, t);
        if (!exact) throw new Error("No analytical solution");
        worst = Math.max(worst, Math.hypot((xM[i] ?? NaN) - exact.xM, (yM[i] ?? NaN) - exact.yM));
      });
      expect(worst).toBeLessThan(1e-6);
    }
  });
});

describe.each(["rk4", "analytical"] as const)("landing with %s", (solver) => {
  it.each(CASES)("range and flight time within 1e-4 relative: %o", (params) => {
    const trace = simulate(projectileModel, params, { solver, dt: 1e-3, tMax: 300 });
    const { timeS, rangeM } = landing(trace);
    expect(relativeError(timeS, projectileFlightTimeS(params))).toBeLessThan(1e-4);
    expect(relativeError(rangeM, projectileRangeM(params))).toBeLessThan(1e-4);
  });
});
