// Pendulum results text and where the bob is drawn.
import { describe, expect, it } from "vitest";
import { DEFAULT_PARAMS, parseParams } from "../src/experiments/pendulum/definition";
import { sceneLayout } from "../src/experiments/pendulum/geometry";
import { energyText, formatChange, formatStepMs, periodText } from "../src/experiments/pendulum/results";
import { effectiveSettings, runPendulum } from "../src/experiments/pendulum/run";

const run = (changes: Partial<typeof DEFAULT_PARAMS>, solver = "rk4" as const) =>
  runPendulum(effectiveSettings("advanced", parseParams({ ...DEFAULT_PARAMS, ...changes }), solver));

describe("results text", () => {
  it("gives both periods, the difference and the ratio", () => {
    expect(periodText(run({ amplitudeDeg: 60 }))).toBe(
      "Exact period 2.153 s, small-angle period 2.006 s: the exact period is 7.32% longer (ratio 1.0732).",
    );
  });

  it("says that the periods are for no damping when there is damping", () => {
    expect(periodText(run({ dampingPerS: 0.2 }))).toMatch(/^Without damping: Exact period/);
  });

  it.each([
    [0, "less than 0.0001%"],
    [-2e-12, "less than 0.0001%"],
    [0.1234567, "+12.3%"],
    [-0.5, "−50%"],
    [2.641, "+264%"],
  ])("writes an energy change of %f as %s", (change, text) => {
    expect(formatChange(change)).toBe(text);
  });

  it("reports energy drift for a solver, and none for the formula", () => {
    const euler = runPendulum(effectiveSettings("advanced", DEFAULT_PARAMS, "euler"));
    expect(energyText(euler)).toMatch(/^Energy with Explicit Euler: \+\d+(\.\d+)?% at the end/);
    expect(energyText(run({ dampingPerS: 0.2 }))).toContain("a fall is expected");
    expect(
      energyText(runPendulum(effectiveSettings("advanced", DEFAULT_PARAMS, "analytical"))),
    ).toBeNull();
  });

  it("writes the step in milliseconds to four figures", () => {
    expect(formatStepMs(0.001)).toBe("1");
    expect(formatStepMs(0.012847123)).toBe("12.85");
  });
});

describe("scene layout", () => {
  it.each([
    [328, 220, 90],
    [700, 380, 30],
    [328, 220, 170],
  ])("keeps both bobs inside %i x %i at %i degrees", (width, height, maxDeg) => {
    const { bob } = sceneLayout(width, height, maxDeg);
    const angles = maxDeg > 100 ? [0, 90, 180, -135] : [0, maxDeg, -maxDeg];
    for (const angle of angles) {
      const { x, y } = bob(angle);
      expect(x).toBeGreaterThanOrEqual(13);
      expect(x).toBeLessThanOrEqual(width - 13);
      expect(y).toBeGreaterThanOrEqual(13);
      expect(y).toBeLessThanOrEqual(height - 13);
    }
  });

  it("measures the angle from the downward vertical, positive to the right", () => {
    const { bob, pivotX, pivotY, radiusPx } = sceneLayout(400, 300, 30);
    expect(bob(0)).toEqual({ x: pivotX, y: pivotY + radiusPx });
    expect(bob(30).x).toBeCloseTo(pivotX + radiusPx / 2, 10);
  });
});
