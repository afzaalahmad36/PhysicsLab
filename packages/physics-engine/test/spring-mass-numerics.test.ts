// Solver behaviour on the spring: period and position order, energy over 100 periods, damping and
// determinism. The expected orders and energy laws are derived in docs/validation/spring-mass.md.
import { describe, expect, it } from "vitest";
import { springMassPeriodS, type SolverId, type Trace } from "../src";
import { channel, last } from "./helpers";
import { CRITICAL, maxGap, measuredPeriodS, run, spring, SPRING } from "./spring-mass-helpers";

const T0 = springMassPeriodS(0.5, 20);
const OMEGA0 = Math.sqrt(40);

/** Relative error of the mean measured period over `periods` periods. */
const periodError = (solver: SolverId, dt: number, periods: number) =>
  measuredPeriodS(run(SPRING, solver, dt, (periods + 1.5) * T0), periods) / T0 - 1;

describe("order of accuracy", () => {
  // Error ratios when dt is halved, and again. Measured:
  //   explicit Euler  4.002, 3.999   (second order: a linear period ignores the growing amplitude)
  //   semi-implicit   3.998, 4.001
  //   RK4             15.92, 16.04
  it.each([
    { solver: "euler", dt: 2e-3, periods: 1, order: 4, margin: 0.05 },
    { solver: "semiImplicitEuler", dt: 2e-3, periods: 10, order: 4, margin: 0.05 },
    { solver: "rk4", dt: 2e-2, periods: 1, order: 16, margin: 0.5 },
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

  // The leading terms of the validation note, at h = 1 ms (y = h ω₀). Measured / predicted:
  // 1.000, 1.003 and, for RK4 at h = 20 ms, 0.995 (limit |ratio − 1| < 0.02).
  it.each([
    { solver: "euler", dt: 1e-3, predicted: (y: number) => y ** 2 / 3 },
    { solver: "semiImplicitEuler", dt: 1e-3, predicted: (y: number) => -(y ** 2) / 24 },
    { solver: "rk4", dt: 2e-2, predicted: (y: number) => y ** 4 / 120 },
  ] as const)("$solver: the period error is the derived one", ({ solver, dt, predicted }) => {
    const ratio = periodError(solver, dt, 1) / predicted(dt * OMEGA0);
    expect(Math.abs(ratio - 1)).toBeLessThan(0.02);
  });

  // Largest |x − exact| over 3 s. Measured ratios: Euler 2.031, 2.015; semi-implicit 2.009, 2.005;
  // RK4 16.05, 16.02.
  it.each([
    { solver: "euler", dt: 1e-3, order: 2, margin: 0.05 },
    { solver: "semiImplicitEuler", dt: 1e-3, order: 2, margin: 0.05 },
    { solver: "rk4", dt: 2e-2, order: 16, margin: 0.5 },
  ] as const)("$solver: position error order", ({ solver, dt, order, margin }) => {
    const error = (step: number) =>
      maxGap(
        channel(run(SPRING, solver, step, 3), "xM"),
        channel(run(SPRING, "analytical", step, 3), "xM"),
      );
    const errors = [dt, dt / 2, dt / 4].map(error);
    for (const i of [0, 1]) {
      expect(Math.abs((errors[i] as number) / (errors[i + 1] as number) - order)).toBeLessThan(
        margin,
      );
    }
  });
});

describe("energy over 100 periods, dt = 1 ms, no damping", () => {
  const DT = 1e-3;
  const y = DT * OMEGA0;
  /** E/E₀ − 1 at every sample. */
  const drift = (solver: SolverId) => {
    const energy = channel(run(SPRING, solver, DT, 100 * T0), "energyJ");
    const start = energy[0] as number;
    return energy.map((e) => e / start - 1);
  };
  const largest = (values: Float64Array) =>
    values.reduce((max, v) => Math.max(max, Math.abs(v)), 0);

  it("explicit Euler only gains, by (1 + y²) a step (measured 52 times E₀ by the end)", () => {
    const values = drift("euler");
    expect(values.every((v, i) => i === 0 || v > (values[i - 1] as number))).toBe(true);
    expect(last(values)).toBeGreaterThan(40);
    // The last step is a short one up to tMax, so check the sample before it.
    const n = values.length - 2;
    const ratio = ((values[n] as number) + 1) / (1 + y * y) ** n;
    expect(Math.abs(ratio - 1)).toBeLessThan(1e-9);
  });

  it("semi-implicit Euler stays within y/2 of E₀ (measured 3.17e-3, limit 3.3e-3)", () => {
    const values = drift("semiImplicitEuler");
    expect(largest(values)).toBeLessThan(y / 2 / (1 - y / 2));
    expect(largest(values)).toBeLessThan(3.3e-3);
    const tenth = Math.floor(values.length / 10);
    expect(largest(values.subarray(-tenth))).toBeLessThan(1.01 * largest(values.subarray(0, tenth)));
  });

  it("RK4 holds energy (measured 8.8e-11, limit 2e-10)", () => {
    expect(largest(drift("rk4"))).toBeLessThan(2e-10);
  });
});

describe("damping (RK4, dt = 1 ms)", () => {
  // Largest step-to-step rise measured: none in any case.
  it.each([0.2, 2, CRITICAL, 3 * CRITICAL])("c = %f: energy never rises", (dampingKgPerS) => {
    const energy = channel(run(spring({ dampingKgPerS }), "rk4", 1e-3, 10), "energyJ");
    const limit = 1e-15 * (energy[0] as number);
    expect(energy.every((e, i) => i === 0 || e - (energy[i - 1] as number) < limit)).toBe(true);
    expect(last(energy)).toBeLessThan((energy[0] as number) / 5);
  });

  it.each([0.2, 2])("c = %f: each swing is smaller than the one before", (dampingKgPerS) => {
    const swings = run(spring({ dampingKgPerS }), "rk4", 1e-3, 5)
      .events.filter((e) => e.type === "turningPoint")
      .map((e) => Math.abs(e.state.xM ?? Number.NaN));
    expect(swings.length).toBeGreaterThan(5);
    expect(swings.every((v, i) => v < (i === 0 ? 0.2 : (swings[i - 1] as number)))).toBe(true);
  });
});

const SOLVERS: SolverId[] = ["analytical", "euler", "semiImplicitEuler", "rk4"];

describe.each(SOLVERS)("spring-mass determinism (%s)", (solver) => {
  const once = (): Trace => run(spring({ dampingKgPerS: 0.4 }), solver, 0.01, 5);
  // As in determinism.test.ts: 12 significant digits, with residue below 1e-12 counted as zero.
  const round = (v: number) => (Math.abs(v) < 1e-12 ? 0 : Number(v.toPrecision(12)));

  it("two runs are identical", () => {
    expect(once()).toEqual(once());
  });

  it("matches the recorded values at 12 significant digits", () => {
    const trace = once();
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
