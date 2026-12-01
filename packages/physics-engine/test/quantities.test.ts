// Max height, impact speed and angle, energy. Derivations: docs/validation/projectile.md.
import { describe, expect, it } from "vitest";
import {
  projectileImpactAngleRad,
  projectileImpactSpeedMps,
  projectileMaxHeightM,
  projectileModel,
  simulate,
  type ProjectileParams,
} from "../src";
import { channel, DEFAULT_PARAMS, DEG, last } from "./helpers";

const withParams = (params: Partial<ProjectileParams>) => ({ ...DEFAULT_PARAMS, ...params });

function rk4(params: ProjectileParams) {
  return simulate(projectileModel, params, { solver: "rk4", dt: 1e-3, tMax: 300 });
}

/** Speed and angle below horizontal of the last sample of a simulated run. */
function simulatedImpact(params: ProjectileParams) {
  const trace = rk4(params);
  const vx = last(channel(trace, "vxMps"));
  const vy = last(channel(trace, "vyMps"));
  return { speedMps: Math.hypot(vx, vy), angleRad: Math.atan2(-vy, vx) };
}

describe("maximum height", () => {
  it.each([0, 10, 100])("is h for a horizontal launch (h = %i)", (heightM) => {
    expect(projectileMaxHeightM(withParams({ angleRad: 0, heightM }))).toBe(heightM);
  });

  it("is h for a downward launch", () => {
    expect(projectileMaxHeightM(withParams({ angleRad: -30 * DEG, heightM: 10 }))).toBe(10);
  });

  it.each([
    { angleRad: 30 * DEG, heightM: 0 },
    { angleRad: 45 * DEG, heightM: 12 },
    { angleRad: 90 * DEG, heightM: 5 },
  ])("matches the highest simulated sample: %o", (params) => {
    const full = withParams(params);
    const highest = channel(rk4(full), "yM").reduce((a, b) => Math.max(a, b), 0);
    // Sampled every 1 ms, so the true apex is at most g·dt²/8 above the best sample.
    expect(highest).toBeCloseTo(projectileMaxHeightM(full), 5);
  });
});

describe("impact speed", () => {
  it.each([0, 10, 100])("does not depend on the launch angle (h = %i)", (heightM) => {
    const expected = projectileImpactSpeedMps(withParams({ heightM }));
    for (const angleDeg of [5, 30, 45, 60, 89, 90]) {
      const params = withParams({ heightM, angleRad: angleDeg * DEG });
      expect(projectileImpactSpeedMps(params)).toBe(expected);
      expect(simulatedImpact(params).speedMps).toBeCloseTo(expected, 8);
    }
  });
});

describe("impact angle", () => {
  it.each([0, 10, 100])("is 90° for a vertical launch (h = %i)", (heightM) => {
    const params = withParams({ heightM, angleRad: 90 * DEG });
    expect(projectileImpactAngleRad(params)).toBeCloseTo(Math.PI / 2, 12);
    expect(simulatedImpact(params).angleRad).toBeCloseTo(Math.PI / 2, 12);
  });

  it.each([5, 30, 45, 60, 85])("equals the launch angle when h = 0 (%i°)", (angleDeg) => {
    const params = withParams({ angleRad: angleDeg * DEG });
    expect(projectileImpactAngleRad(params)).toBeCloseTo(angleDeg * DEG, 12);
    expect(simulatedImpact(params).angleRad).toBeCloseTo(angleDeg * DEG, 8);
  });

  it("matches the simulation from a height", () => {
    const params = withParams({ angleRad: 20 * DEG, heightM: 30 });
    expect(simulatedImpact(params).angleRad).toBeCloseTo(projectileImpactAngleRad(params), 8);
  });
});

describe("energy conservation along the RK4 trace", () => {
  it.each([
    {},
    { angleRad: 30 * DEG, heightM: 10 },
    { angleRad: 90 * DEG, heightM: 100 },
    { speedMps: 100, angleRad: 80 * DEG, gravityMps2: 25 },
  ])("keeps (vx² + vy²)/2 + g·y constant: %o", (override) => {
    const params = withParams(override);
    const trace = rk4(params);
    const yM = channel(trace, "yM");
    const vx = channel(trace, "vxMps");
    const vy = channel(trace, "vyMps");
    const initial = params.speedMps ** 2 / 2 + params.gravityMps2 * params.heightM;
    let worst = 0;
    trace.t.forEach((_, i) => {
      const energy =
        ((vx[i] ?? NaN) ** 2 + (vy[i] ?? NaN) ** 2) / 2 + params.gravityMps2 * (yM[i] ?? NaN);
      worst = Math.max(worst, Math.abs(energy - initial) / initial);
    });
    expect(worst).toBeLessThan(1e-10);
  });
});
