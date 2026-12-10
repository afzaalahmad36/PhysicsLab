// The spring-mass lab's logic: URL state, what each mode runs, the result wording and the scene's
// geometry. The physics itself is tested in the engine.
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { DEFAULT_PARAMS, parseParams } from "../src/experiments/spring-mass/definition";
import { MIN_SPRING_PX, sceneLayout, springPoints, WALL_PX } from "../src/experiments/spring-mass/geometry";
import {
  energyText,
  periodKind,
  resultText,
  resultTiles,
} from "../src/experiments/spring-mass/results";
import { effectiveSettings, runSpringMass } from "../src/experiments/spring-mass/run";
import { energyRows, positionRows } from "../src/experiments/spring-mass/tables";
import { parseUrlState, serializeUrlState } from "../src/experiments/spring-mass/url-state";
import { MAX_STEPS } from "../src/lib/lab/step";

const run = (extra: Partial<typeof DEFAULT_PARAMS> = {}, mode = "advanced" as const) =>
  runSpringMass(effectiveSettings(mode, { ...DEFAULT_PARAMS, ...extra }, "rk4"));

describe("parameters and URL", () => {
  it("clamps to the limits and falls back on junk", () => {
    expect(parseParams({ massKg: "99", stiffnessNPerM: "0", amplitudeM: "abc", periods: "2.6" })).toEqual(
      { ...DEFAULT_PARAMS, massKg: 5, stiffnessNPerM: 1, periods: 3 },
    );
    expect(parseParams({ dampingKgPerS: "-1" }).dampingKgPerS).toBe(0);
  });

  it("round-trips every setting", () => {
    const state = {
      params: { ...DEFAULT_PARAMS, massKg: 1.25, dampingKgPerS: 0.4 },
      mode: "advanced",
      solver: "euler",
      velocity: true,
      debug: false,
    } as const;
    expect(parseUrlState(serializeUrlState(state))).toEqual({ ...state, versionMismatch: false });
  });

  it("reports a link made for another version, and defaults unknown modes and solvers", () => {
    const parsed = parseUrlState("?v=2&mode=measure&solver=magic");
    expect(parsed.versionMismatch).toBe(true);
    expect(parsed.mode).toBe("guided");
    expect(parsed.solver).toBe("rk4");
  });
});

describe("what each mode runs", () => {
  const params = { ...DEFAULT_PARAMS, dampingKgPerS: 1, dtMs: 10, stiffnessNPerM: 40 };

  it("keeps damping in Free, and solver and step only in Advanced", () => {
    expect(effectiveSettings("guided", params, "euler")).toMatchObject({
      dampingKgPerS: 0,
      dtMs: 1,
      solver: "rk4",
      stiffnessNPerM: 40,
    });
    expect(effectiveSettings("free", params, "euler")).toMatchObject({
      dampingKgPerS: 1,
      dtMs: 1,
      solver: "rk4",
    });
    expect(effectiveSettings("advanced", params, "euler")).toMatchObject({
      dampingKgPerS: 1,
      dtMs: 10,
      solver: "euler",
    });
  });

  it("runs whole undamped periods, with no more than 20,000 steps", () => {
    const long = run({ massKg: 5, stiffnessNPerM: 1, periods: 20 });
    expect(long.durationS).toBeCloseTo(20 * 2 * Math.PI * Math.sqrt(5), 10);
    expect(long.dtS).toBe(long.durationS / MAX_STEPS);
    expect(long.t).toHaveLength(MAX_STEPS + 1);
  });

  it("splits the energy into kinetic and potential, which add to the total", () => {
    const { kineticJ, potentialJ, energyJ } = run({ dampingKgPerS: 0.5 });
    energyJ.forEach((total, i) =>
      expect((kineticJ[i] as number) + (potentialJ[i] as number)).toBeCloseTo(total, 12),
    );
  });

  it("has table rows every quarter period", () => {
    const result = run({ periods: 3 });
    expect(positionRows(result)).toHaveLength(13);
    expect(energyRows(result)[0]).toHaveLength(4);
    expect(positionRows(result).at(-1)?.[0]).toBe(result.durationS);
  });
});

describe("results in words", () => {
  it("gives period, frequency and no damping by default", () => {
    expect(resultTiles(run()).map(([, value]) => value)).toEqual(["0.993 s", "1.007 Hz", "None"]);
  });

  it("says no oscillation when overdamped or critical", () => {
    const over = run({ massKg: 0.1, stiffnessNPerM: 1, dampingKgPerS: 5 });
    expect(periodKind(over)).toBe("none");
    expect(resultTiles(over).map(([, value]) => value)).toEqual(["No oscillation", "—", "Overdamped"]);
    expect(resultText(over)).toContain("no period");
    // c = 2 √(0.5 × 2) = 2.
    const critical = run({ stiffnessNPerM: 2, dampingKgPerS: 2 });
    expect(resultTiles(critical).map(([, value]) => value)).toEqual(["No oscillation", "—", "Critical"]);
  });

  it("says longer than this run just below critical damping", () => {
    // c_c = 2 √0.1 = 0.6325.
    const near = run({ massKg: 0.1, stiffnessNPerM: 1, dampingKgPerS: 0.632 });
    expect(near.regime).toBe("underdamped");
    expect(periodKind(near)).toBe("long");
    expect(resultTiles(near)[0]?.[1]).toBe("Longer than this run");
  });

  it("still gives the period of a lightly damped run of one period", () => {
    expect(periodKind(run({ dampingKgPerS: 0.5, periods: 1 }))).toBe("period");
  });

  it("reports the energy that explicit Euler adds", () => {
    const euler = runSpringMass(effectiveSettings("advanced", DEFAULT_PARAMS, "euler"));
    expect(euler.energyChange.end).toBeGreaterThan(0.2);
    expect(energyText(euler)).toContain("Explicit Euler: +");
    expect(energyText(run({ dampingKgPerS: 0.5 }))).toContain("Damping removes energy");
  });
});

describe("scene", () => {
  it("keeps the spring and block between the wall and the right edge, however far they swing", () => {
    for (const maxAbsM of [0.02, 0.5, 40]) {
      const { blockX, blockPx } = sceneLayout(360, 190, maxAbsM);
      expect(blockX(-maxAbsM) - blockPx / 2).toBeGreaterThanOrEqual(WALL_PX + MIN_SPRING_PX - 1e-9);
      expect(blockX(maxAbsM) + blockPx / 2).toBeLessThanOrEqual(360);
    }
  });

  it("draws a larger amplitude larger", () => {
    const { blockX } = sceneLayout(600, 300, 0.1);
    expect(blockX(0.1) - blockX(0)).toBeCloseTo((blockX(0.5) - blockX(0)) / 5, 10);
  });

  it("draws the spring from end to end with its coils", () => {
    const points = springPoints(10, 210, 50, 12, 10);
    expect(points[0]).toEqual([10, 50]);
    expect(points.at(-1)).toEqual([210, 50]);
    expect(points).toHaveLength(24);
    expect(points.every(([, y]) => Math.abs(y - 50) <= 12)).toBe(true);
  });

  it("uses only the instrument screen's colours", () => {
    const root = resolve(import.meta.dirname, "../src");
    const scene = readFileSync(join(root, "experiments/spring-mass/Scene.tsx"), "utf8");
    const tokens = readFileSync(join(root, "app/globals.css"), "utf8");
    const colors = scene.match(/#[0-9a-f]{6}/gi) ?? [];
    expect(colors).toHaveLength(3);
    for (const color of colors) {
      expect(tokens).toMatch(new RegExp(`--screen[a-z-]*: ${color};`, "i"));
    }
  });
});
