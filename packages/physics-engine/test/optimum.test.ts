// Best angle, minimum speed, path and level-ground range: docs/validation/projectile.md.
import { describe, expect, it } from "vitest";
import {
  projectileBestAngleRad,
  projectileMaxHeightM,
  projectileMinSpeedForHeightMps,
  projectileModel,
  projectileRangeM,
  simulate,
  type ProjectileParams,
} from "../src";
import { channel, DEFAULT_PARAMS, DEG, landing } from "./helpers";

const base = (override: Partial<ProjectileParams>) => ({ ...DEFAULT_PARAMS, ...override });

describe("best launch angle", () => {
  it.each([1, 25, 100])("is 45° from level ground (u = %i)", (speedMps) => {
    expect(projectileBestAngleRad(base({ speedMps }))).toBeCloseTo(45 * DEG, 12);
  });

  it("is about 41.1° with range 73.0 m from a 10 m cliff at 25 m/s", () => {
    const params = base({ heightM: 10 });
    const best = projectileBestAngleRad(params);
    expect(best / DEG).toBeCloseTo(41.1, 1);
    expect(projectileRangeM({ ...params, angleRad: best })).toBeCloseTo(73.0, 1);
  });

  it.each([
    { speedMps: 25, heightM: 10 },
    { speedMps: 5, heightM: 100 },
    { speedMps: 100, heightM: 1 },
    { speedMps: 12, heightM: 30, gravityMps2: 1.6 },
  ])("beats every other angle, and gives (u/g)√(u² + 2gh): %o", (override) => {
    const params = base(override);
    const { speedMps: u, gravityMps2: g, heightM: h } = params;
    const best = projectileBestAngleRad(params);
    const longest = projectileRangeM({ ...params, angleRad: best });
    expect(longest).toBeCloseTo((u / g) * Math.sqrt(u * u + 2 * g * h), 9);
    expect(best).toBeLessThan(45 * DEG);
    for (let degrees = 0; degrees <= 90; degrees += 0.1) {
      expect(projectileRangeM({ ...params, angleRad: degrees * DEG })).toBeLessThanOrEqual(
        longest + 1e-9,
      );
    }
  });

  it("has no answer at zero speed and rejects bad input", () => {
    expect(() => projectileBestAngleRad(base({ speedMps: 0 }))).toThrow(RangeError);
    expect(() => projectileBestAngleRad(base({ gravityMps2: 0 }))).toThrow(RangeError);
  });
});

describe("minimum speed to reach a height", () => {
  const level = { gravityMps2: 9.81, heightM: 0 };

  it.each([
    { targetM: 20, heightM: 0 },
    { targetM: 20, heightM: 5 },
    { targetM: 150, heightM: 100 },
  ])("reaches exactly the target when launched vertically: %o", ({ targetM, heightM }) => {
    const speedMps = projectileMinSpeedForHeightMps(targetM, { ...level, heightM });
    const params = base({ speedMps, heightM, angleRad: 90 * DEG });
    expect(projectileMaxHeightM(params)).toBeCloseTo(targetM, 9);
    // Any slower, at any angle, falls short.
    expect(projectileMaxHeightM({ ...params, speedMps: speedMps - 0.01 })).toBeLessThan(targetM);
    expect(projectileMaxHeightM({ ...params, angleRad: 80 * DEG })).toBeLessThan(targetM);
  });

  it.each([10, 5, 0, -3])("is 0 (any speed works) for H = %i m from h = 10 m", (targetM) => {
    expect(projectileMinSpeedForHeightMps(targetM, { ...level, heightM: 10 })).toBe(0);
  });

  it("rejects bad input", () => {
    expect(() => projectileMinSpeedForHeightMps(Number.NaN, level)).toThrow(RangeError);
    expect(() => projectileMinSpeedForHeightMps(10, { ...level, heightM: -1 })).toThrow(RangeError);
  });
});

describe("formulas for the path and level-ground range", () => {
  it.each([
    { angleRad: 30 * DEG, heightM: 15, speedMps: 20 },
    { angleRad: 75 * DEG, heightM: 0, speedMps: 40 },
  ])("y(x) matches the simulated path: %o", (override) => {
    const params = base(override);
    const { speedMps: u, angleRad: a, gravityMps2: g, heightM: h } = params;
    const trace = simulate(projectileModel, params, { solver: "rk4", dt: 0.01, tMax: 60 });
    const xM = channel(trace, "xM");
    channel(trace, "yM").forEach((y, i) => {
      const x = xM[i] ?? Number.NaN;
      const formula = h + x * Math.tan(a) - (g * x * x) / (2 * u * u * Math.cos(a) ** 2);
      expect(y).toBeCloseTo(formula, 8);
    });
  });

  it.each([10, 30, 45, 80])("R = u² sin 2θ / g at h = 0 (%i°)", (degrees) => {
    const params = base({ angleRad: degrees * DEG });
    const trace = simulate(projectileModel, params, { solver: "rk4", dt: 0.001, tMax: 60 });
    const formula = (25 * 25 * Math.sin(2 * degrees * DEG)) / 9.81;
    expect(landing(trace).rangeM).toBeCloseTo(formula, 8);
  });
});
