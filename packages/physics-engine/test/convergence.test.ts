// PLAN §10 "Convergence". RK4's order is measured on the test oscillator, because RK4 is exact
// for constant acceleration (see docs/validation/projectile.md).
import { describe, expect, it } from "vitest";
import { projectileModel, simulate, type NumericalSolverId } from "../src";
import { channel, DEFAULT_PARAMS, last, oscillator } from "./helpers";

function projectileErrorM(solver: NumericalSolverId, dt: number): number {
  const tMax = 2;
  const trace = simulate(projectileModel, DEFAULT_PARAMS, { solver, dt, tMax });
  const exact = projectileModel.analytical?.(DEFAULT_PARAMS, tMax);
  if (!exact) throw new Error("No analytical solution");
  return Math.hypot(
    last(channel(trace, "xM")) - exact.xM,
    last(channel(trace, "yM")) - exact.yM,
  );
}

function oscillatorError(solver: NumericalSolverId, dt: number): number {
  const tMax = 10;
  const trace = simulate(oscillator, null, { solver, dt, tMax });
  return Math.hypot(
    last(channel(trace, "x")) - Math.cos(tMax),
    last(channel(trace, "v")) + Math.sin(tMax),
  );
}

describe("convergence order (error ratio when dt is halved)", () => {
  it.each(["euler", "semiImplicitEuler"] as const)("%s on the projectile is about 2", (solver) => {
    const ratio = projectileErrorM(solver, 0.01) / projectileErrorM(solver, 0.005);
    expect(ratio).toBeCloseTo(2, 3);
  });

  it("Euler on the oscillator is about 2", () => {
    const ratio = oscillatorError("euler", 0.001) / oscillatorError("euler", 0.0005);
    expect(ratio).toBeGreaterThan(1.9);
    expect(ratio).toBeLessThan(2.1);
  });

  it("RK4 on the oscillator is about 16", () => {
    const ratio = oscillatorError("rk4", 0.1) / oscillatorError("rk4", 0.05);
    expect(ratio).toBeGreaterThan(14);
    expect(ratio).toBeLessThan(18);
  });

  it("RK4 is exact to rounding on the projectile, even with a large step", () => {
    expect(projectileErrorM("rk4", 0.5)).toBeLessThan(1e-12);
  });
});
