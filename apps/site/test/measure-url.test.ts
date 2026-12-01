// Measure mode's URL, chart columns and number formatting.
import { describe, expect, it } from "vitest";
import { parseUrlState } from "../src/experiments/projectile/url-state";
import { pointsFor, withUncertainty } from "../src/lib/measurement/points";
import type { MeasureSetup } from "../src/lib/measurement/readings";
import { parseMeasureUrl, serializeMeasureUrl } from "../src/lib/measurement/url";

describe("Measure mode URL", () => {
  it.each<MeasureSetup>([
    { seed: 0, noise: true, mysteryG: false, task: "g" },
    { seed: 4294967295, noise: false, mysteryG: true, task: "speed" },
    { seed: 12345, noise: true, mysteryG: true, task: "g" },
  ])("round-trips seed and settings: %o", (setup) => {
    const url = serializeMeasureUrl(setup);
    expect(parseMeasureUrl(url)).toEqual(setup);
    expect(parseUrlState(url)).toMatchObject({ mode: "measure", versionMismatch: false });
  });

  it("carries no true value", () => {
    const url = serializeMeasureUrl({ seed: 1, noise: true, mysteryG: true, task: "speed" });
    expect([...new URLSearchParams(url).keys()]).toEqual([
      "v",
      "mode",
      "seed",
      "noise",
      "mystery",
      "task",
    ]);
  });

  it("has safe defaults", () => {
    expect(parseMeasureUrl("?mode=measure")).toEqual({
      seed: undefined,
      noise: true,
      mysteryG: false,
      task: "g",
    });
  });

  it.each(["", "-1", "1.5", "1e3", "abc", "4294967296", "99999999999"])(
    "rejects the seed %j",
    (seed) => {
      expect(parseMeasureUrl(`?seed=${seed}`).seed).toBeUndefined();
    },
  );

  it("takes the preset of the task for a flag that is not given", () => {
    expect(parseMeasureUrl("?task=speed")).toMatchObject({ noise: true, mysteryG: true });
    expect(parseMeasureUrl("?task=speed&mystery=0&noise=0")).toMatchObject({
      noise: false,
      mysteryG: false,
    });
  });

  it("falls back for an unknown task or flag", () => {
    expect(parseMeasureUrl("?task=pendulum&noise=yes&mystery=true")).toMatchObject({
      task: "g",
      noise: true,
      mysteryG: false,
    });
  });
});

describe("plotted columns", () => {
  const trials = [{ number: 1, heightM: 20, timeS: 2, rangeM: 25 }];

  it("task g plots t² against h", () => {
    expect(pointsFor("g", trials)).toEqual({ x: [20], y: [4] });
  });

  it("task speed plots t against R, keeping the noisy time on the y axis", () => {
    expect(pointsFor("speed", trials)).toEqual({ x: [25], y: [2] });
  });
});

describe("value with uncertainty", () => {
  it.each([
    [0.2041, 0.0063, 2, "0.2041", "0.0063"],
    [9.799, 0.302, 1, "9.8", "0.3"],
    [9.81, 1.24, 1, "10", "1"],
    [123.4, 23, 1, "120", "20"],
    [9.81, 0.0996, 1, "9.81", "0.10"],
  ] as const)("writes %s ± %s to %s figure(s)", (value, uncertainty, figures, v, u) => {
    expect(withUncertainty(value, uncertainty, figures)).toEqual({ value: v, uncertainty: u });
  });

  it("handles a perfect fit", () => {
    expect(withUncertainty(9.810000001, 0, 1)).toEqual({ value: "9.81", uncertainty: "0" });
  });
});
