import { describe, expect, it } from "vitest";
import {
  DEFAULT_PARAMS,
  MODES,
  PARAM_NAMES,
  PARAM_SPECS,
  parseParams,
  type Params,
} from "../src/experiments/projectile/definition";
import {
  DEFAULT_STATE,
  parseUrlState,
  serializeUrlState,
} from "../src/experiments/projectile/url-state";

/** Small seeded generator, so the round-trip cases are the same on every run. */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

describe("definition", () => {
  it("has the planned defaults and limits", () => {
    expect(DEFAULT_PARAMS).toEqual({ speedMps: 25, angleDeg: 45, gravityMps2: 9.81, heightM: 0 });
    expect(PARAM_SPECS).toEqual({
      speedMps: { min: 1, max: 100, defaultValue: 25 },
      angleDeg: { min: 0, max: 90, defaultValue: 45 },
      gravityMps2: { min: 1, max: 25, defaultValue: 9.81 },
      heightM: { min: 0, max: 100, defaultValue: 0 },
    });
  });

  it("accepts numbers as well as strings", () => {
    expect(parseParams({ speedMps: 40, angleDeg: "30" })).toMatchObject({
      speedMps: 40,
      angleDeg: 30,
    });
    expect(parseParams({ speedMps: Number.NaN }).speedMps).toBe(25);
  });
});

describe("URL round trip", () => {
  it("restores 200 random states exactly", () => {
    const random = seeded(1);
    for (let i = 0; i < 200; i++) {
      const params = Object.fromEntries(
        PARAM_NAMES.map((name) => {
          const { min, max } = PARAM_SPECS[name];
          return [name, min + random() * (max - min)];
        }),
      ) as Params;
      const state = { params, mode: MODES[i % 2] ?? "guided" };
      expect(parseUrlState(serializeUrlState(state))).toEqual({
        ...state,
        versionMismatch: false,
      });
    }
  });

  it.each(["min", "max"] as const)("keeps the %s limits", (limit) => {
    const params = Object.fromEntries(
      PARAM_NAMES.map((name) => [name, PARAM_SPECS[name][limit]]),
    ) as Params;
    expect(parseUrlState(serializeUrlState({ params, mode: "free" })).params).toEqual(params);
  });

  it("writes the version, every parameter and the mode", () => {
    expect(serializeUrlState(DEFAULT_STATE)).toBe(
      "?v=1&speedMps=25&angleDeg=45&gravityMps2=9.81&heightM=0&mode=guided",
    );
  });
});

describe("URL parsing of untrusted input", () => {
  it("uses defaults for an empty query", () => {
    expect(parseUrlState("")).toEqual({ ...DEFAULT_STATE, versionMismatch: false });
  });

  it("clamps out-of-range values", () => {
    expect(parseUrlState("?speedMps=1e9&angleDeg=-5&gravityMps2=0&heightM=101").params).toEqual({
      speedMps: 100,
      angleDeg: 0,
      gravityMps2: 1,
      heightM: 100,
    });
  });

  it.each([
    "",
    " ",
    "abc",
    "NaN",
    "Infinity",
    "-Infinity",
    "1e999",
    "0x20",
    "12abc",
    "1,5",
    "[1]",
    "<script>alert(1)</script>",
    "9".repeat(10_000),
  ])("replaces the malformed value %j with the default", (bad) => {
    const query = new URLSearchParams(PARAM_NAMES.map((name) => [name, bad]));
    expect(parseUrlState(`?${query}`).params).toEqual(DEFAULT_PARAMS);
  });

  it("survives broken percent-encoding", () => {
    expect(parseUrlState("?speedMps=%E0%A4%A&%=%&&=").params).toEqual(DEFAULT_PARAMS);
  });

  it("takes the first of duplicated keys", () => {
    expect(parseUrlState("?speedMps=30&speedMps=40").params.speedMps).toBe(30);
  });

  it("ignores unknown keys, including object prototype names", () => {
    const parsed = parseUrlState("?__proto__=1&constructor=2&utm_source=x&speedMps=30");
    expect(parsed.params).toEqual({ ...DEFAULT_PARAMS, speedMps: 30 });
    expect(Object.keys(parsed.params)).toEqual(PARAM_NAMES);
  });

  it.each(["advanced", "FREE", "", "x"])("falls back to guided for mode %j", (mode) => {
    expect(parseUrlState(`?mode=${mode}`).mode).toBe("guided");
  });

  it.each([
    ["?v=1", false],
    ["?speedMps=30", false],
    ["?v=2&speedMps=30", true],
    ["?v=abc", true],
    ["?v=", true],
  ])("flags a version mismatch for %s: %s", (search, expected) => {
    expect(parseUrlState(search).versionMismatch).toBe(expected);
  });

  it("still reads values from a different version", () => {
    expect(parseUrlState("?v=2&speedMps=30").params.speedMps).toBe(30);
  });
});
