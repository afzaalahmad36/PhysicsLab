// PLAN §10 "Limiting cases".
import { describe, expect, it } from "vitest";
import { projectileModel, simulate, type ProjectileParams, type SolverId } from "../src";
import { DEFAULT_PARAMS, DEG, landing } from "./helpers";

function rangeM(params: ProjectileParams, solver: SolverId, dt = 1e-3): number {
  return landing(simulate(projectileModel, params, { solver, dt, tMax: 60 })).rangeM;
}

/** Launch angle (degrees, 0.1° resolution) giving the largest simulated range. */
function bestAngleDeg(heightM: number): number {
  let best = { angleDeg: 0, rangeM: -1 };
  for (let tenth = 200; tenth <= 600; tenth++) {
    const angleDeg = tenth / 10;
    const params = { ...DEFAULT_PARAMS, heightM, angleRad: angleDeg * DEG };
    const range = rangeM(params, "analytical", 0.1);
    if (range > best.rangeM) best = { angleDeg, rangeM: range };
  }
  return best.angleDeg;
}

describe.each(["analytical", "rk4"] as const)("limiting cases (%s)", (solver) => {
  it("a 90° launch has zero range", () => {
    expect(rangeM({ ...DEFAULT_PARAMS, angleRad: 90 * DEG }, solver)).toBeCloseTo(0, 10);
  });

  it.each([5, 15, 30, 40])("%i° and its complement give equal range at h = 0", (angleDeg) => {
    const low = rangeM({ ...DEFAULT_PARAMS, angleRad: angleDeg * DEG }, solver);
    const high = rangeM({ ...DEFAULT_PARAMS, angleRad: (90 - angleDeg) * DEG }, solver);
    expect(high).toBeCloseTo(low, 8);
  });
});

describe("optimal launch angle", () => {
  it("is 45° from the ground", () => {
    expect(bestAngleDeg(0)).toBeCloseTo(45, 6);
  });

  it("is below 45° from a height, and falls as the height grows", () => {
    const at10 = bestAngleDeg(10);
    const at50 = bestAngleDeg(50);
    expect(at10).toBeLessThan(45);
    expect(at50).toBeLessThan(at10);
  });
});
