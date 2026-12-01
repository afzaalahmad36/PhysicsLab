import { projectileMaxHeightM } from "@physicslab/physics-engine";
import { describe, expect, it } from "vitest";
import { PARAM_SPECS, SLIDER_STEPS } from "../src/experiments/projectile/definition";
import { slowestLaunchForHeight } from "../src/experiments/projectile/min-speed";

const level = { gravityMps2: 9.81, heightM: 0 };

/** Whether a slider can be set exactly to `value`. */
const onStep = (value: number, min: number, step: number) =>
  Math.abs((value - min) / step - Math.round((value - min) / step)) < 1e-9;

describe("the 20 m challenge is solvable with the sliders", () => {
  const slowest = slowestLaunchForHeight(20, level);
  if (slowest.anySpeedWorks) throw new Error("Expected a minimum speed");

  it("needs 19.81 m/s exactly, so 20 m/s on the slider", () => {
    expect(slowest.exactMps).toBeCloseTo(19.81, 2);
    expect(slowest.sliderMps).toBe(20);
    expect(onStep(20, PARAM_SPECS.speedMps.min, SLIDER_STEPS.speedMps)).toBe(true);
    expect(onStep(90, PARAM_SPECS.angleDeg.min, SLIDER_STEPS.angleDeg)).toBe(true);
  });

  it("reaches about 20.39 m, within 0.5 m of the target and 0.5 m/s of the minimum", () => {
    const heightM = projectileMaxHeightM({
      ...level,
      speedMps: slowest.sliderMps,
      angleRad: Math.PI / 2,
    });
    expect(heightM).toBeCloseTo(20.39, 2);
    expect(Math.abs(heightM - 20)).toBeLessThanOrEqual(0.5);
    expect(slowest.sliderMps - slowest.exactMps).toBeLessThanOrEqual(0.5);
  });
});

describe("any speed works", () => {
  it.each([
    { targetM: 5, heightM: 10 },
    { targetM: 10, heightM: 10 },
    // Needs less than the slider's lowest speed of 1 m/s.
    { targetM: 10.01, heightM: 10 },
  ])("when the target is at or barely above the launch point: %o", ({ targetM, heightM }) => {
    expect(slowestLaunchForHeight(targetM, { ...level, heightM })).toEqual({ anySpeedWorks: true });
  });
});
