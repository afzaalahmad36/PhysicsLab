import { describe, expect, it } from "vitest";
import { projectileModel, simulate, type ProjectileParams, type SolverId } from "../src";
import { channel, DEFAULT_PARAMS, DEG, landing, last } from "./helpers";

const SOLVERS: SolverId[] = ["analytical", "euler", "semiImplicitEuler", "rk4"];

describe.each(SOLVERS)("landing event (%s)", (solver) => {
  const run = (params: Partial<ProjectileParams>, dt = 0.01, tMax = 60) =>
    simulate(projectileModel, { ...DEFAULT_PARAMS, ...params }, { solver, dt, tMax });

  it("ends the trace exactly at y = 0", () => {
    const trace = run({});
    const yM = channel(trace, "yM");
    const { timeS } = landing(trace);
    expect(last(trace.t)).toBe(timeS);
    expect(last(yM)).toBe(0);
    expect(trace.events[0]?.state.yM).toBe(0);
    expect(yM.slice(0, -1).every((y) => y >= 0)).toBe(true);
    expect(trace.t.every((t, i) => i === 0 || t > (trace.t[i - 1] ?? Infinity))).toBe(true);
    for (const values of Object.values(trace.channels)) {
      expect(values).toHaveLength(trace.t.length);
    }
  });

  it("lands a horizontal launch from a height", () => {
    const trace = run({ angleRad: 0, heightM: 10 }, 0.001);
    expect(landing(trace).timeS).toBeCloseTo(Math.sqrt((2 * 10) / 9.81), 2);
  });

  it("lands immediately for a horizontal launch from the ground", () => {
    const trace = run({ angleRad: 0 });
    expect(landing(trace)).toEqual({ timeS: 0, rangeM: 0 });
    expect(trace.t).toHaveLength(1);
  });

  it("finds the landing when one step is longer than the whole flight", () => {
    const trace = run({ speedMps: 5, angleRad: 30 * DEG }, 10);
    expect(landing(trace).timeS).toBeGreaterThan(0.2);
    expect(Math.abs(last(channel(trace, "yM")))).toBeLessThan(1e-9);
  });

  it("stops at tMax without an event if still in the air", () => {
    const trace = run({}, 0.01, 1);
    expect(trace.events).toEqual([]);
    expect(last(trace.t)).toBe(1);
  });
});

describe("snapping the landing sample", () => {
  const unsnapped = {
    ...projectileModel,
    events: (projectileModel.events ?? []).map(({ type, value, direction }) => ({
      type,
      value,
      direction,
    })),
  };
  const cases: Partial<ProjectileParams>[] = [
    {},
    { angleRad: 30 * DEG, heightM: 10 },
    { angleRad: 0 },
    { angleRad: 90 * DEG },
  ];

  it.each(SOLVERS.flatMap((solver) => cases.map((params) => ({ solver, params }))))(
    "changes only y at the last sample: $solver $params",
    ({ solver, params }) => {
      const full = { ...DEFAULT_PARAMS, ...params };
      const opts = { solver, dt: 0.01, tMax: 60 };
      const snapped = simulate(projectileModel, full, opts);
      const raw = simulate(unsnapped, full, opts);

      // Flight time and range are untouched.
      expect(landing(snapped)).toEqual(landing(raw));
      expect(snapped.t).toEqual(raw.t);
      for (const name of ["xM", "vxMps", "vyMps"]) {
        expect(channel(snapped, name)).toEqual(channel(raw, name));
      }
      expect(channel(snapped, "yM").slice(0, -1)).toEqual(channel(raw, "yM").slice(0, -1));
      expect(Math.abs(last(channel(raw, "yM")))).toBeLessThan(1e-9);
    },
  );
});

describe("projectile parameter validation", () => {
  it.each<Partial<ProjectileParams>>([
    { heightM: -1 },
    { gravityMps2: 0 },
    { speedMps: -1 },
    { angleRad: Number.NaN },
  ])("rejects %o", (bad) => {
    expect(() =>
      simulate(projectileModel, { ...DEFAULT_PARAMS, ...bad }, { solver: "rk4", dt: 0.1, tMax: 1 }),
    ).toThrow(RangeError);
  });
});
