// The note for a bob that goes over the top.
import { describe, expect, it } from "vitest";
import { DEFAULT_PARAMS, parseParams, type Solver } from "../src/experiments/pendulum/definition";
import { spinText } from "../src/experiments/pendulum/results";
import { effectiveSettings, runPendulum } from "../src/experiments/pendulum/run";

const run = (solver: Solver, dtMs: number) =>
  runPendulum(
    effectiveSettings("advanced", parseParams({ ...DEFAULT_PARAMS, amplitudeDeg: 90, dtMs }), solver),
  );

describe("spin note", () => {
  it("appears when explicit Euler with a large step adds enough energy", () => {
    const spinning = run("euler", 20);
    expect(spinning.maxAbsDeg).toBeGreaterThan(180);
    expect(spinText(spinning)).toContain("went over the top");
  });

  it.each([
    ["euler", 1],
    ["rk4", 50],
    ["semiImplicitEuler", 50],
    ["analytical", 50],
  ] as const)("is absent with %s at %i ms", (solver, dtMs) => {
    expect(spinText(run(solver, dtMs))).toBeNull();
  });
});
