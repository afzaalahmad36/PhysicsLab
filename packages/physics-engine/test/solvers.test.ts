import { describe, expect, it } from "vitest";
import { simulate, steppers } from "../src";
import { channel, last, oscillator, type OscillatorState } from "./helpers";

const derivative = (s: OscillatorState) => oscillator.derivative(s, null, 0);
const start = { x: 1, v: 0.5 };
const dt = 0.1;

describe("solver single steps", () => {
  it("explicit Euler uses the old state for both updates", () => {
    const next = steppers.euler(derivative, start, 0, dt, ["v"]);
    expect(next.x).toBeCloseTo(1 + 0.1 * 0.5, 14);
    expect(next.v).toBeCloseTo(0.5 - 0.1 * 1, 14);
  });

  it("semi-implicit Euler moves position with the new velocity", () => {
    const next = steppers.semiImplicitEuler(derivative, start, 0, dt, ["v"]);
    expect(next.v).toBeCloseTo(0.4, 14);
    expect(next.x).toBeCloseTo(1 + 0.1 * 0.4, 14);
  });

  it("RK4 matches the exact solution to fifth order in one step", () => {
    const next = steppers.rk4(derivative, start, 0, dt, ["v"]);
    expect(next.x).toBeCloseTo(Math.cos(dt) + 0.5 * Math.sin(dt), 6);
    expect(next.v).toBeCloseTo(-Math.sin(dt) + 0.5 * Math.cos(dt), 6);
  });

  it("does not mutate the input state", () => {
    for (const step of Object.values(steppers)) {
      const input = { ...start };
      step(derivative, input, 0, dt, ["v"]);
      expect(input).toEqual(start);
    }
  });
});

describe("simulate with a model without events", () => {
  it("runs to tMax and records invariants as channels", () => {
    const trace = simulate(oscillator, null, { solver: "rk4", dt: 0.01, tMax: 1 });
    expect(trace.events).toEqual([]);
    expect(trace.t).toHaveLength(101);
    expect(last(trace.t)).toBe(1);
    expect(last(channel(trace, "energy"))).toBeCloseTo(0.5, 8);
  });

  it("shortens the last step to land on tMax", () => {
    const trace = simulate(oscillator, null, { solver: "rk4", dt: 0.3, tMax: 1 });
    expect(Array.from(trace.t)).toEqual([0, 0.3, 0.6, 3 * 0.3, 1]);
  });

  it("rejects an analytical run without a closed form", () => {
    expect(() => simulate(oscillator, null, { solver: "analytical", dt: 0.1, tMax: 1 })).toThrow(
      /no analytical/,
    );
  });

  it.each([
    { dt: 0, tMax: 1 },
    { dt: -0.1, tMax: 1 },
    { dt: Number.NaN, tMax: 1 },
    { dt: 0.1, tMax: -1 },
    { dt: 0.1, tMax: Number.POSITIVE_INFINITY },
    { dt: 1e-9, tMax: 1e9 },
  ])("rejects dt=$dt tMax=$tMax", ({ dt, tMax }) => {
    expect(() => simulate(oscillator, null, { solver: "rk4", dt, tMax })).toThrow(RangeError);
  });
});
