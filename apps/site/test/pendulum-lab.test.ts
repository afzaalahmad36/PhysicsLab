// Pendulum definition, URL state, step cap and table rows.
import { describe, expect, it } from "vitest";
import {
  DEFAULT_PARAMS,
  MODES,
  PARAM_NAMES,
  PARAM_SPECS,
  parseParams,
  SOLVERS,
} from "../src/experiments/pendulum/definition";
import { effectiveSettings, MAX_STEPS, runPendulum, stepS } from "../src/experiments/pendulum/run";
import { angleRows, energyRows } from "../src/experiments/pendulum/tables";
import {
  DEFAULT_STATE,
  parseUrlState,
  serializeUrlState,
} from "../src/experiments/pendulum/url-state";

const settings = (changes: Partial<typeof DEFAULT_PARAMS> = {}) =>
  effectiveSettings("advanced", { ...DEFAULT_PARAMS, ...changes }, "rk4");
const LONGEST = { lengthM: 3, gravityMps2: 1, amplitudeDeg: 90, periods: 20 };

describe("parameters", () => {
  it("has the specified defaults", () => {
    expect(DEFAULT_PARAMS).toEqual({
      lengthM: 1,
      amplitudeDeg: 30,
      gravityMps2: 9.81,
      dampingPerS: 0,
      periods: 5,
      dtMs: 1,
    });
  });

  it.each(PARAM_NAMES)("clamps %s and rejects junk", (name) => {
    const { min, max, defaultValue } = PARAM_SPECS[name];
    expect(parseParams({ [name]: -1e9 })[name]).toBe(min);
    expect(parseParams({ [name]: 1e9 })[name]).toBe(max);
    for (const junk of ["abc", "", "0x10", Number.NaN, null, {}]) {
      expect(parseParams({ [name]: junk })[name]).toBe(defaultValue);
    }
  });

  it("keeps the run length a whole number of periods", () => {
    expect(parseParams({ periods: "2.6" }).periods).toBe(3);
  });
});

describe("URL state", () => {
  it("round-trips every mode and solver", () => {
    for (const mode of MODES) {
      for (const solver of SOLVERS) {
        for (const debug of [false, true]) {
          const state = {
            params: parseParams({ lengthM: 2.35, amplitudeDeg: 61, dampingPerS: 0.2, dtMs: 7.5 }),
            mode,
            solver,
            debug,
          };
          expect(parseUrlState(serializeUrlState(state))).toEqual({
            ...state,
            versionMismatch: false,
          });
        }
      }
    }
  });

  it("falls back to the defaults for an empty or junk query", () => {
    for (const search of ["", "?mode=x&solver=y&lengthM=z&debug=yes"]) {
      expect(parseUrlState(search)).toEqual({ ...DEFAULT_STATE, versionMismatch: false });
    }
  });

  it("writes no debug flag unless asked, and warns about another version", () => {
    expect(serializeUrlState(DEFAULT_STATE)).not.toContain("debug");
    expect(parseUrlState("?v=2").versionMismatch).toBe(true);
  });
});

describe("what runs in each mode", () => {
  const params = parseParams({ dampingPerS: 0.5, dtMs: 20, periods: 7, gravityMps2: 3 });

  it.each(["guided", "free"] as const)("%s: no damping, RK4, 1 ms", (mode) => {
    expect(effectiveSettings(mode, params, "euler")).toEqual({
      ...params,
      dampingPerS: 0,
      dtMs: 1,
      solver: "rk4",
    });
  });

  it("advanced: as chosen", () => {
    expect(effectiveSettings("advanced", params, "euler")).toEqual({ ...params, solver: "euler" });
  });
});

describe("step cap: max(chosen, run length / 20,000)", () => {
  it("leaves runs up to 20 s at 1 ms", () => {
    expect(stepS(10, 0.001)).toBe(0.001);
    expect(stepS(20, 0.001)).toBe(0.001);
    expect(stepS(40, 0.001)).toBe(0.002);
    expect(stepS(40, 0.01)).toBe(0.01);
  });

  it("does not touch the default run", () => {
    const run = runPendulum(settings());
    expect(run.dtS).toBe(0.001);
    expect(run.durationS).toBe(5 * run.exactPeriodS);
  });

  it("holds the longest run to 20,000 steps, with 1,000 per period", () => {
    const run = runPendulum(settings(LONGEST));
    expect(run.chosenDtS).toBe(0.001);
    expect(run.dtS).toBe(run.durationS / MAX_STEPS);
    expect(run.t).toHaveLength(MAX_STEPS + 1);
    expect(run.exactPeriodS / run.dtS).toBeCloseTo(1000, 6);
  });
});

describe("run", () => {
  it("gives both periods and a shared time axis", () => {
    const run = runPendulum(settings({ amplitudeDeg: 60 }));
    expect(run.exactPeriodS / run.smallPeriodS).toBeCloseTo(1.0732, 4);
    expect(run.smallDeg).toHaveLength(run.t.length);
    expect(run.thetaDeg[0]).toBeCloseTo(60, 12);
    expect(run.smallDeg[0]).toBeCloseTo(60, 12);
  });

  it("shows explicit Euler gaining energy and swinging past the release angle", () => {
    const run = runPendulum(effectiveSettings("advanced", DEFAULT_PARAMS, "euler"));
    expect(run.energyChange?.end).toBeGreaterThan(0.1);
    expect(run.maxAbsDeg).toBeGreaterThan(31);
    expect(runPendulum(settings()).energyChange?.largest).toBeLessThan(1e-9);
  });

  it("has no energy change for the formula, which is then both pendulums", () => {
    const run = runPendulum(effectiveSettings("advanced", DEFAULT_PARAMS, "analytical"));
    expect(run.energyChange).toBeNull();
    expect(run.thetaDeg).toEqual(run.smallDeg);
  });

  it("times itself only with a clock", () => {
    let calls = 0;
    expect(runPendulum(settings(), () => 7 * calls++).computeMs).toBe(7);
    expect(runPendulum(settings()).computeMs).toBe(0);
  });
});

describe("table rows", () => {
  const run = runPendulum(settings({ periods: 20 }));

  it("lists the angle every quarter period", () => {
    const rows = angleRows(run);
    expect(rows).toHaveLength(81);
    // Released at the top, through the bottom after a quarter, back at the top after a period.
    expect(rows[0]?.[1]).toBeCloseTo(30, 10);
    expect(rows[1]?.[1]).toBeCloseTo(0, 2);
    expect(rows[4]?.[1]).toBeCloseTo(30, 2);
    expect(rows[80]?.[0]).toBe(run.durationS);
  });

  it("lists energy once per period", () => {
    expect(energyRows(run)).toHaveLength(21);
  });
});
