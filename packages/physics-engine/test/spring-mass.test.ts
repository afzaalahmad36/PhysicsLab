// Spring-mass model against docs/validation/spring-mass.md: closed forms, periods, damping regimes
// and events. Each limit is about four times the measured value given beside it.
import { describe, expect, it } from "vitest";
import {
  springMassCriticalDampingKgPerS,
  springMassDampedPeriodS,
  springMassDampingRegime,
  springMassPeriodS,
  type SolverId,
  type SpringMassParams,
} from "../src";
import { channel, last } from "./helpers";
import {
  CRITICAL,
  crossingTimes,
  maxGap,
  measuredPeriodS,
  run,
  spring,
  SPRING,
} from "./spring-mass-helpers";

const NUMERICAL: SolverId[] = ["euler", "semiImplicitEuler", "rk4"];
const T0 = springMassPeriodS(0.5, 20);

describe("periods", () => {
  it("undamped: T = 2π √(m/k)", () => {
    expect(T0).toBeCloseTo(0.9934588, 7);
    expect(springMassPeriodS(1, 1)).toBeCloseTo(2 * Math.PI, 12);
  });

  it("damped: T_d = 2π / √(k/m − (c/2m)²), longer than T₀ and equal to it at c = 0", () => {
    expect(springMassDampedPeriodS(0.5, 20, 0)).toBeCloseTo(T0, 15);
    expect(springMassDampedPeriodS(0.5, 20, 1)).toBeCloseTo((2 * Math.PI) / Math.sqrt(39), 12);
    expect(springMassDampedPeriodS(0.5, 20, 1)).toBeGreaterThan(T0);
  });

  it.each([1, 2])("critical and overdamped (c = %i c_c) have no period", (factor) => {
    expect(() => springMassDampedPeriodS(0.5, 20, factor * CRITICAL)).toThrow(RangeError);
  });

  // Measured relative difference between any two amplitudes: 2.2e-16 (limit 1e-12).
  it("measured period does not depend on the amplitude", () => {
    const periods = [0.02, 0.1, 0.2, 0.5].map((amplitudeM) =>
      measuredPeriodS(run(spring({ amplitudeM }), "rk4", 1e-3, 12 * T0), 10),
    );
    for (const period of periods) {
      expect(Math.abs(period / (periods[0] as number) - 1)).toBeLessThan(1e-12);
      // Against 2π √(m/k): measured 1.33e-11, the RK4 term y⁴/120.
      expect(Math.abs(period / T0 - 1)).toBeLessThan(5e-11);
    }
  });

  // Measured |ratio − 2|: 2.5e-11 (the RK4 error differs at the two masses).
  it("T scales as √m: four times the mass, twice the period", () => {
    const period = (massKg: number) =>
      measuredPeriodS(
        run(spring({ massKg }), "rk4", 1e-3, 7 * springMassPeriodS(massKg, 20)),
        5,
      );
    expect(springMassPeriodS(2, 20) / springMassPeriodS(0.5, 20)).toBeCloseTo(2, 12);
    expect(Math.abs(period(2) / period(0.5) - 2)).toBeLessThan(1e-10);
  });

  // Measured relative error at dt = 1 ms: 1.2e-11 at both.
  it.each([0.5, 3])("measured period with damping c = %f is T_d", (dampingKgPerS) => {
    const trace = run(spring({ dampingKgPerS }), "rk4", 1e-3, 6 * T0);
    const expected = springMassDampedPeriodS(0.5, 20, dampingKgPerS);
    expect(Math.abs(measuredPeriodS(trace, 3) / expected - 1)).toBeLessThan(5e-11);
  });
});

describe("analytical solution against RK4 (dt = 1 ms, 5 s)", () => {
  // Largest gap as a share of A (x) and of ω₀A (v). Measured values are in the validation note. The
  // overdamped runs have a fast transient (rate 37 /s), so RK4 is less accurate there.
  it.each<[string, Partial<SpringMassParams>, number, number]>([
    ["undamped", {}, 2e-9, 2e-9],
    ["underdamped", { dampingKgPerS: 0.5 }, 3e-10, 3e-10],
    ["underdamped with initial velocity", { dampingKgPerS: 0.5, initialVelocityMps: -1.5 }, 4e-10, 4e-10],
    ["critical", { dampingKgPerS: CRITICAL }, 1e-10, 1e-10],
    ["critical with initial velocity", { dampingKgPerS: CRITICAL, initialVelocityMps: -3 }, 2e-10, 2e-10],
    ["overdamped", { dampingKgPerS: 3 * CRITICAL }, 8e-10, 4e-9],
    ["overdamped with initial velocity", { dampingKgPerS: 3 * CRITICAL, initialVelocityMps: -3 }, 1e-8, 6e-8],
  ])("%s", (_name, extra, xLimit, vLimit) => {
    const params = spring(extra);
    const exact = run(params, "analytical", 1e-3, 5);
    const numerical = run(params, "rk4", 1e-3, 5);
    expect(maxGap(channel(exact, "xM"), channel(numerical, "xM")) / 0.2).toBeLessThan(xLimit);
    const speedScale = 0.2 * Math.sqrt(40);
    expect(maxGap(channel(exact, "vMps"), channel(numerical, "vMps")) / speedScale).toBeLessThan(
      vLimit,
    );
  });

  it("starts at the release state in every regime", () => {
    for (const dampingKgPerS of [0, 1, CRITICAL, 20]) {
      const trace = run(spring({ dampingKgPerS, initialVelocityMps: 0.7 }), "analytical", 0.1, 0.1);
      expect(channel(trace, "xM")[0]).toBe(0.2);
      expect(channel(trace, "vMps")[0]).toBe(0.7);
    }
  });

  it("stays finite on a long, heavily overdamped run, where cosh would overflow", () => {
    const params = { massKg: 0.1, stiffnessNPerM: 1, dampingKgPerS: 5, amplitudeM: 0.5 };
    const trace = run(params, "analytical", 1, 1000);
    for (const name of ["xM", "vMps"]) {
      expect(channel(trace, name).every(Number.isFinite)).toBe(true);
    }
  });
});

describe("critical damping boundary, c = 2 √(mk)", () => {
  it("is 2 √(mk)", () => {
    expect(springMassCriticalDampingKgPerS(0.5, 20)).toBeCloseTo(2 * Math.sqrt(10), 14);
    expect(springMassCriticalDampingKgPerS(1, 1)).toBe(2);
  });

  it("names the regime, 1e-9 on either side included", () => {
    const regime = (c: number) => springMassDampingRegime(0.5, 20, c);
    expect(regime(0)).toBe("underdamped");
    expect(regime(CRITICAL * (1 - 1e-9))).toBe("underdamped");
    expect(regime(CRITICAL)).toBe("critical");
    expect(regime(CRITICAL * (1 + 1e-9))).toBe("overdamped");
  });

  // Largest gap between neighbouring formulas, as a share of A or ω₀A: measured 4.5e-10 from rest,
  // 9.1e-10 with v₀ = −3 m/s, the same on both sides. It is the effect of changing c by 1e-9.
  it.each([0, -3])("the three formulas agree across it (v₀ = %i m/s)", (initialVelocityMps) => {
    const at = (factor: number) =>
      run(
        spring({ dampingKgPerS: CRITICAL * factor, initialVelocityMps }),
        "analytical",
        1e-3,
        5,
      );
    const critical = at(1);
    for (const factor of [1 - 1e-9, 1 + 1e-9]) {
      const near = at(factor);
      expect(maxGap(channel(near, "xM"), channel(critical, "xM")) / 0.2).toBeLessThan(4e-9);
      expect(
        maxGap(channel(near, "vMps"), channel(critical, "vMps")) / (0.2 * Math.sqrt(40)),
      ).toBeLessThan(4e-9);
    }
  });

  it.each([1, 1 + 1e-9, 1.5, 3])("at c = %f c_c, released from rest, x never crosses zero", (f) => {
    for (const solver of [...NUMERICAL, "analytical"] as const) {
      const trace = run(spring({ dampingKgPerS: f * CRITICAL }), solver, 1e-3, 20);
      expect(crossingTimes(trace)).toHaveLength(0);
      expect(trace.events).toEqual([]);
      expect(channel(trace, "xM").every((x) => x > 0)).toBe(true);
    }
  });

  it("below it, the swing crosses zero (c = 0.5 c_c)", () => {
    const trace = run(spring({ dampingKgPerS: 0.5 * CRITICAL }), "rk4", 1e-3, 3);
    // T_d = 1.147 s; the first upward crossing is at 1.5 half periods less the phase.
    expect(crossingTimes(trace)).toHaveLength(2);
  });

  it("overdamped with a push towards equilibrium crosses once, from above", () => {
    const params = spring({ dampingKgPerS: 3 * CRITICAL, initialVelocityMps: -10 });
    const x = channel(run(params, "rk4", 1e-3, 10), "xM");
    const signChanges = x.filter((v, i) => i > 0 && v < 0 !== (x[i - 1] as number) < 0).length;
    expect(signChanges).toBe(1);
    expect(last(x)).toBeLessThan(0);
  });
});

describe("events", () => {
  // 10.25 periods from rest: v = 0 every T/2 (20 times), upward crossings at 3T/4 + nT (10).
  it.each([...NUMERICAL, "analytical"] as const)("%s: 20 turning points, 10 crossings", (solver) => {
    const trace = run(SPRING, solver, 1e-3, 10.25 * T0);
    const count = (type: string) => trace.events.filter((e) => e.type === type).length;
    expect(count("turningPoint")).toBe(20);
    expect(count("zeroCrossing")).toBe(10);
    expect(trace.events).toHaveLength(30);
  });

  it("are located: first crossing at 3T/4, first turning point at T/2 with x = −A", () => {
    const trace = run(SPRING, "rk4", 1e-3, 2 * T0);
    expect(crossingTimes(trace)[0]).toBeCloseTo(0.75 * T0, 9);
    const turn = trace.events.find((e) => e.type === "turningPoint");
    expect(turn?.t).toBeCloseTo(T0 / 2, 9);
    expect(turn?.state.xM).toBeCloseTo(-0.2, 9);
  });

  it("add no samples: the time step stays uniform", () => {
    expect(run(SPRING, "rk4", 0.01, 3).t).toHaveLength(301);
  });

  it("at rest at equilibrium stays there, with no events", () => {
    for (const solver of NUMERICAL) {
      const trace = run(spring({ amplitudeM: 0 }), solver, 0.01, 5);
      expect(last(channel(trace, "xM"))).toBe(0);
      expect(trace.events).toEqual([]);
    }
  });
});

describe("spring-mass model", () => {
  it.each<Partial<SpringMassParams>>([
    { massKg: 0 },
    { massKg: Number.NaN },
    { stiffnessNPerM: 0 },
    { dampingKgPerS: -0.1 },
    { amplitudeM: -0.1 },
    { initialVelocityMps: Number.POSITIVE_INFINITY },
  ])("rejects %o", (bad) => {
    expect(() => run(spring(bad), "rk4", 0.01, 1)).toThrow(RangeError);
  });

  it("records E = ½ m v² + ½ k x²", () => {
    const trace = run(spring({ initialVelocityMps: 2 }), "rk4", 0.01, 1);
    expect(channel(trace, "energyJ")[0]).toBeCloseTo(0.25 * 4 + 10 * 0.04, 12);
  });
});
