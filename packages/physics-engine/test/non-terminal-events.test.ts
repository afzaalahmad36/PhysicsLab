// Events that are recorded while the run goes on. The oscillator x = cos t gives exact event times.
import { describe, expect, it } from "vitest";
import { simulate, type EventFn, type Model, type SolverId } from "../src";
import { oscillator, type OscillatorState } from "./helpers";

const NUMERICAL: SolverId[] = ["euler", "semiImplicitEuler", "rk4"];

const turning: EventFn<OscillatorState>[] = (["rising", "falling"] as const).map((direction) => ({
  type: "turn",
  value: (s) => s.v,
  direction,
  terminal: false,
}));

const withEvents = (
  events: EventFn<OscillatorState>[],
): Model<null, OscillatorState> => ({ ...oscillator, events });

/** Steps x by exactly 1 per second, so samples land exactly on zero. */
interface LineState {
  x: number;
  v: number;
}
const line = (start: number, speed: number, events: EventFn<LineState>[]) =>
  simulate<null, LineState>(
    {
      id: "test-line",
      velocityKeys: ["v"],
      initialState: () => ({ x: start, v: speed }),
      derivative: (s) => ({ x: s.v, v: 0 }),
      events,
    },
    null,
    { solver: "euler", dt: 1, tMax: 4 },
  );

describe.each(NUMERICAL)("non-terminal events (%s)", (solver) => {
  const opts = { solver, dt: 0.001, tMax: 10 };

  it("records every crossing and runs to tMax", () => {
    const trace = simulate(withEvents(turning), null, opts);
    expect(trace.events.map((e) => e.type)).toEqual(["turn", "turn", "turn"]);
    trace.events.forEach((event, i) => {
      expect(Math.abs(event.t - (i + 1) * Math.PI)).toBeLessThan(0.01);
    });
    expect(trace.t[trace.t.length - 1]).toBe(10);
  });

  it("leaves the samples exactly as without events", () => {
    const plain = simulate(oscillator, null, opts);
    const watched = simulate(withEvents(turning), null, opts);
    expect(watched.t).toEqual(plain.t);
    expect(watched.channels).toEqual(plain.channels);
  });

  it("does not fire at the release from rest (v = 0 at t = 0)", () => {
    const trace = simulate(withEvents(turning), null, { ...opts, tMax: 1 });
    expect(trace.events).toEqual([]);
  });
});

describe("a sample exactly on zero", () => {
  const crossing = (direction: "rising" | "falling"): EventFn<LineState> => ({
    type: "zero",
    value: (s) => s.x,
    direction,
    terminal: false,
  });

  it.each([
    ["rising", -2, 1],
    ["falling", 2, -1],
  ] as const)("counts once (%s)", (direction, start, speed) => {
    const trace = line(start, speed, [crossing(direction)]);
    expect(Array.from(trace.channels.x ?? [])).toContain(0);
    expect(trace.events).toHaveLength(1);
    expect(trace.events[0]?.t).toBeCloseTo(2, 12);
  });

  it("does not fire when starting on zero", () => {
    expect(line(0, 1, [crossing("rising")]).events).toEqual([]);
    expect(line(0, -1, [crossing("falling")]).events).toEqual([]);
  });
});

describe("terminal and non-terminal together", () => {
  const at = (x: number, terminal?: boolean): EventFn<LineState> => ({
    type: `x${x}`,
    value: (s) => s.x - x,
    direction: "rising",
    ...(terminal === undefined ? {} : { terminal }),
  });

  it("lists one step's events in time order and stops at the terminal one", () => {
    // One step of 1 s from x = -0.5 to 9.5 passes all four marks.
    const trace = simulate<null, LineState>(
      {
        id: "test-line",
        velocityKeys: ["v"],
        initialState: () => ({ x: -0.5, v: 10 }),
        derivative: (s) => ({ x: s.v, v: 0 }),
        events: [at(8, false), at(5), at(2, false), at(1, false)],
      },
      null,
      { solver: "euler", dt: 1, tMax: 4 },
    );
    expect(trace.events.map((e) => e.type)).toEqual(["x1", "x2", "x5"]);
    expect(trace.t).toHaveLength(2);
    expect(trace.t[1]).toBe(trace.events[2]?.t);
  });

  it("treats a missing flag as terminal", () => {
    const trace = line(-2, 1, [at(0)]);
    expect(trace.t[trace.t.length - 1]).toBeCloseTo(2, 12);
    expect(line(-2, 1, [at(0, true)])).toEqual(trace);
  });

  it("applies snap to the recorded state only", () => {
    const snapped: EventFn<LineState> = { ...at(0.5, false), snap: (s) => ({ ...s, x: 123 }) };
    const trace = line(0, 1, [snapped]);
    expect(trace.events[0]?.state.x).toBe(123);
    expect(Array.from(trace.channels.x ?? [])).toEqual([0, 1, 2, 3, 4]);
  });
});
