// Pendulum model and periods against docs/validation/pendulum.md. Tolerances come from measured
// values (given in the comments) with a margin.
import { describe, expect, it } from "vitest";
import {
  pendulumExactPeriodS,
  pendulumModel,
  pendulumSmallAnglePeriodS,
  simulate,
  type PendulumParams,
  type SolverId,
} from "../src";
import { channel, DEG, last } from "./helpers";
import { at, crossingTimes, maxAngleGap, PENDULUM } from "./pendulum-helpers";

const NUMERICAL: SolverId[] = ["euler", "semiImplicitEuler", "rk4"];

describe("periods", () => {
  const ratio = (amplitudeRad: number) =>
    pendulumExactPeriodS(1, 9.81, amplitudeRad) / pendulumSmallAnglePeriodS(1, 9.81);

  it("small angle: T = 2π √(L/g)", () => {
    expect(pendulumSmallAnglePeriodS(1, 9.81)).toBeCloseTo(2.00607, 5);
    expect(pendulumSmallAnglePeriodS(9.81, 9.81)).toBeCloseTo(2 * Math.PI, 12);
    expect(pendulumExactPeriodS(1, 9.81, 0)).toBe(pendulumSmallAnglePeriodS(1, 9.81));
  });

  it.each([
    [5, 1.0005],
    [30, 1.0174],
    [60, 1.0732],
    [90, 1.1803],
  ])("exact / small angle at %i° is about %f", (degrees, expected) => {
    expect(ratio(degrees * DEG)).toBeCloseTo(expected, 4);
  });

  // The next series term is 173 θ⁶ / 737280, about 2.35e-4 θ⁶; measured 2.35e-4 to 2.39e-4.
  it.each([5, 10, 20, 30])("agrees with the two-term series at %i°", (degrees) => {
    const a = degrees * DEG;
    const series = 1 + a ** 2 / 16 + (11 * a ** 4) / 3072;
    expect(Math.abs(ratio(a) - series)).toBeLessThan(3e-4 * a ** 6);
  });

  it("does not depend on L or g as a ratio, and grows with amplitude", () => {
    const other = pendulumExactPeriodS(3, 1.62, 1) / pendulumSmallAnglePeriodS(3, 1.62);
    expect(other).toBeCloseTo(ratio(1), 14);
    const angles = [1, 30, 60, 90, 150, 179].map((d) => ratio(d * DEG));
    expect([...angles].sort((a, b) => a - b)).toEqual(angles);
  });

  it.each([-0.1, Math.PI, Number.NaN])("rejects amplitude %f", (amplitudeRad) => {
    expect(() => pendulumExactPeriodS(1, 9.81, amplitudeRad)).toThrow(RangeError);
  });
});

describe("pendulum model", () => {
  it.each<Partial<PendulumParams>>([
    { lengthM: 0 },
    { gravityMps2: 0 },
    { amplitudeRad: -1 },
    { amplitudeRad: Math.PI },
    { dampingPerS: -0.1 },
    { dampingPerS: Number.NaN },
  ])("rejects %o", (bad) => {
    expect(() =>
      simulate(pendulumModel, { ...PENDULUM, ...bad }, { solver: "rk4", dt: 0.01, tMax: 1 }),
    ).toThrow(RangeError);
  });

  it("records energy per unit mass: g L (1 − cos θ₀) at release", () => {
    const trace = simulate(pendulumModel, at(60), { solver: "rk4", dt: 0.01, tMax: 1 });
    expect(channel(trace, "energyJPerKg")[0]).toBeCloseTo(9.81 * 0.5, 12);
  });

  it("at rest stays at rest, with no events", () => {
    for (const solver of NUMERICAL) {
      const trace = simulate(pendulumModel, at(0), { solver, dt: 0.01, tMax: 5 });
      expect(last(channel(trace, "thetaRad"))).toBe(0);
      expect(trace.events).toEqual([]);
    }
  });

  it("small-angle solution is θ₀ cos ωt and its derivative", () => {
    const w = Math.sqrt(9.81);
    const state = pendulumModel.analytical?.(at(5), 0.7);
    expect(state?.thetaRad).toBeCloseTo(5 * DEG * Math.cos(w * 0.7), 14);
    expect(state?.omegaRadPs).toBeCloseTo(-5 * DEG * w * Math.sin(w * 0.7), 14);
  });

  it("damped small-angle solution matches its formula and its own derivative", () => {
    const p = at(5, { dampingPerS: 0.5 });
    const wd = Math.sqrt(9.81 - 0.25 / 4);
    const theta = (t: number) =>
      5 * DEG * Math.exp(-0.25 * t) * (Math.cos(wd * t) + (0.25 / wd) * Math.sin(wd * t));
    for (const t of [0, 0.4, 1.9]) {
      const state = pendulumModel.analytical?.(p, t);
      expect(state?.thetaRad).toBeCloseTo(theta(t), 14);
      expect(state?.omegaRadPs).toBeCloseTo((theta(t + 1e-6) - theta(t - 1e-6)) / 2e-6, 8);
    }
  });

  it("refuses the closed form when not underdamped, but still integrates", () => {
    const p = at(30, { dampingPerS: 7 });
    expect(() => simulate(pendulumModel, p, { solver: "analytical", dt: 0.1, tMax: 1 })).toThrow(
      RangeError,
    );
    const trace = simulate(pendulumModel, p, { solver: "rk4", dt: 0.01, tMax: 5 });
    expect(Math.abs(last(channel(trace, "thetaRad")))).toBeLessThan(30 * DEG);
  });
});

describe("small-angle model against RK4", () => {
  const gap = (degrees: number, dampingPerS = 0) =>
    maxAngleGap(at(degrees, { dampingPerS }), 5);

  it("stays close at 5° over five periods (measured 1.42% of θ₀, limit 2%)", () => {
    expect(gap(5)).toBeLessThan(0.02);
  });

  // The remaining gap is the sin θ ≈ θ error, not the formula: it is 5.7e-4, 1.16e-4 and 2.7e-5
  // of θ₀ at 1°.
  it.each([
    [0, 1e-3],
    [0.2, 2e-4],
    [1, 5e-5],
  ])("at 1° with c = %f the gap is under %f of θ₀", (dampingPerS, limit) => {
    expect(gap(1, dampingPerS)).toBeLessThan(limit);
  });

  it.each([0.2, 1])("the gap falls as θ₀² (c = %f)", (dampingPerS) => {
    expect(gap(1, dampingPerS) / gap(0.1, dampingPerS)).toBeCloseTo(100, 0);
  });

  it("is about 7% short in period at 60°", () => {
    const run = (solver: SolverId) => {
      const times = crossingTimes(
        simulate(pendulumModel, at(60), { solver, dt: 1e-3, tMax: 5 }),
      );
      return (times[1] as number) - (times[0] as number);
    };
    const percent = (run("rk4") / run("analytical") - 1) * 100;
    expect(percent).toBeGreaterThan(7.2);
    expect(percent).toBeLessThan(7.4);
  });
});

describe("event counts over ten periods", () => {
  it.each(["analytical", "semiImplicitEuler", "rk4"] as SolverId[])(
    "%s: 20 turning points and 10 upward crossings",
    (solver) => {
      const period =
        solver === "analytical"
          ? pendulumSmallAnglePeriodS(1, 9.81)
          : pendulumExactPeriodS(1, 9.81, 60 * DEG);
      // A quarter period more, so the 20th turning point is not on the last sample.
      const trace = simulate(pendulumModel, at(60), { solver, dt: 1e-3, tMax: 10.25 * period });
      const count = (type: string) => trace.events.filter((e) => e.type === type).length;
      expect(count("turningPoint")).toBe(20);
      expect(count("zeroCrossing")).toBe(10);
      expect(trace.events).toHaveLength(30);
      expect(trace.events.every((e, i) => i === 0 || e.t > (trace.events[i - 1]?.t ?? 0))).toBe(true);
      // The release is not a turning point: the first is half a period later. Event times are good
      // to one step: semi-implicit Euler's zero crossings are half a step early (see the validation
      // note), which the period cancels.
      const turn = trace.events.find((e) => e.type === "turningPoint")?.t ?? Number.NaN;
      expect(Math.abs(turn - period / 2)).toBeLessThan(1e-3);
      expect(Math.abs((crossingTimes(trace)[0] as number) - 0.75 * period)).toBeLessThan(1e-3);
    },
  );

  it("snaps the crossing variable in the recorded state", () => {
    const trace = simulate(pendulumModel, at(60), { solver: "rk4", dt: 0.01, tMax: 3 });
    for (const event of trace.events) {
      expect(event.state[event.type === "turningPoint" ? "omegaRadPs" : "thetaRad"]).toBe(0);
    }
  });
});
