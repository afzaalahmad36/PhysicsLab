// Solver behaviour on the pendulum (PLAN §10): period accuracy and order, energy over 100 periods,
// damping and determinism. Each tolerance is set from the measured value in its comment.
import { describe, expect, it } from "vitest";
import {
  pendulumExactPeriodS,
  pendulumModel,
  simulate,
  type SolverId,
  type Trace,
} from "../src";
import { channel, DEG, last } from "./helpers";
import { at, crossingTimes, PENDULUM } from "./pendulum-helpers";

const PERIOD_60_S = pendulumExactPeriodS(1, 9.81, 60 * DEG);

/** Relative error of the mean simulated period over `periods` periods at 60°. */
function periodError(solver: SolverId, dt: number, periods: number): number {
  const tMax = (periods + 1.5) * PERIOD_60_S;
  const times = crossingTimes(simulate(pendulumModel, at(60), { solver, dt, tMax }));
  const span = (times[periods] as number) - (times[0] as number);
  return span / periods / PERIOD_60_S - 1;
}

describe("simulated period", () => {
  it("RK4 at dt = 1 ms matches the AGM period (measured 5.3e-13, limit 5e-12)", () => {
    expect(Math.abs(periodError("rk4", 1e-3, 1))).toBeLessThan(5e-12);
    expect(Math.abs(periodError("rk4", 1e-3, 10))).toBeLessThan(5e-12);
  });

  // Error ratios when dt is halved, and again. Measured:
  //   explicit Euler  2.03, 2.02   (its amplitude grows, so the period error is first order)
  //   semi-implicit   3.99, 3.99   (second order in the period, first order in the angle)
  //   RK4             15.41, 15.70
  // RK4 is measured over one period at coarse steps: at 1 ms its error is near rounding.
  it.each([
    { solver: "euler", dt: 2e-3, periods: 1, order: 2, margin: 0.1 },
    { solver: "semiImplicitEuler", dt: 2e-2, periods: 10, order: 4, margin: 0.1 },
    { solver: "rk4", dt: 2e-2, periods: 1, order: 16, margin: 1 },
  ] as const)(
    "$solver: halving dt divides the period error by about $order",
    ({ solver, dt, periods, order, margin }) => {
      const errors = [dt, dt / 2, dt / 4].map((step) => periodError(solver, step, periods));
      for (const i of [0, 1]) {
        const ratio = (errors[i] as number) / (errors[i + 1] as number);
        expect(Math.abs(ratio - order)).toBeLessThan(margin);
      }
    },
  );

  // Measured 2.00 for both.
  it.each(["euler", "semiImplicitEuler"] as const)("%s is first order in the angle", (solver) => {
    const error = (dt: number) => {
      const run = (id: SolverId, step: number) =>
        channel(simulate(pendulumModel, at(60), { solver: id, dt: step, tMax: 4 }), "thetaRad");
      const coarse = run(solver, dt);
      const fine = run("rk4", dt / 20);
      return coarse.reduce(
        (max, v, i) => Math.max(max, Math.abs(v - (fine[Math.min(i * 20, fine.length - 1)] ?? 0))),
        0,
      );
    };
    expect(Math.abs(error(2e-3) / error(1e-3) - 2)).toBeLessThan(0.1);
    expect(Math.abs(error(1e-3) / error(5e-4) - 2)).toBeLessThan(0.1);
  });
});

describe("energy over 100 periods at 60°, dt = 1 ms, no damping", () => {
  /** E/E₀ − 1 at every sample. */
  const drift = (solver: SolverId) => {
    const trace = simulate(pendulumModel, at(60), { solver, dt: 1e-3, tMax: 100 * PERIOD_60_S });
    const energy = channel(trace, "energyJPerKg");
    const start = energy[0] as number;
    return energy.map((e) => e / start - 1);
  };
  const largest = (values: Float64Array) =>
    values.reduce((max, v) => Math.max(max, Math.abs(v)), 0);

  it("explicit Euler only ever gains energy (measured +264% by the end)", () => {
    const values = drift("euler");
    expect(values.every((v, i) => i === 0 || v >= (values[i - 1] as number))).toBe(true);
    expect(last(values)).toBeGreaterThan(2);
  });

  it("semi-implicit Euler stays bounded (measured 1.47e-3, limit 2e-3)", () => {
    const values = drift("semiImplicitEuler");
    expect(largest(values)).toBeLessThan(2e-3);
    // Bounded, not slowly growing: the last tenth swings no wider than the first.
    const tenth = Math.floor(values.length / 10);
    expect(largest(values.subarray(-tenth))).toBeLessThan(1.01 * largest(values.subarray(0, tenth)));
  });

  it("RK4 holds energy (measured 2.2e-12, limit 1e-11)", () => {
    expect(largest(drift("rk4"))).toBeLessThan(1e-11);
  });
});

describe("damping (RK4, dt = 1 ms, 60°)", () => {
  const run = (dampingPerS: number): Trace =>
    simulate(pendulumModel, at(60, { dampingPerS }), { solver: "rk4", dt: 1e-3, tMax: 20 });

  // Largest step-to-step rise measured: none at c = 0.1, 1.6e-16 of E₀ (rounding) at c = 1.
  it.each([0.1, 1])("c = %f: energy never rises", (c) => {
    const energy = channel(run(c), "energyJPerKg");
    const limit = 1e-14 * (energy[0] as number);
    expect(energy.every((e, i) => i === 0 || e - (energy[i - 1] as number) < limit)).toBe(true);
    expect(last(energy)).toBeLessThan((energy[0] as number) / 5);
  });

  it.each([0.1, 1])("c = %f: each swing is smaller than the one before", (c) => {
    const swings = run(c)
      .events.filter((e) => e.type === "turningPoint")
      .map((e) => Math.abs(e.state.thetaRad ?? Number.NaN));
    expect(swings.length).toBeGreaterThan(10);
    expect(swings.every((v, i) => v < (i === 0 ? 60 * DEG : (swings[i - 1] as number)))).toBe(true);
  });
});

const SOLVERS: SolverId[] = ["analytical", "euler", "semiImplicitEuler", "rk4"];

describe.each(SOLVERS)("pendulum determinism (%s)", (solver) => {
  const run = () =>
    simulate(pendulumModel, { ...PENDULUM, dampingPerS: 0.2 }, { solver, dt: 0.01, tMax: 10 });
  // As in determinism.test.ts: 12 significant digits, with residue below 1e-12 counted as zero.
  const round = (v: number) => (Math.abs(v) < 1e-12 ? 0 : Number(v.toPrecision(12)));

  it("two runs are identical", () => {
    expect(run()).toEqual(run());
  });

  it("matches the recorded values at 12 significant digits", () => {
    const trace = run();
    const pick = (values: Float64Array) =>
      Array.from(values.filter((_, i) => i % 50 === 0), round);
    expect({
      sampleCount: trace.t.length,
      channels: Object.fromEntries(
        Object.entries(trace.channels).map(([name, values]) => [name, pick(values)]),
      ),
      events: trace.events.map((e) => ({ type: e.type, t: round(e.t) })),
    }).toMatchSnapshot();
  });
});
