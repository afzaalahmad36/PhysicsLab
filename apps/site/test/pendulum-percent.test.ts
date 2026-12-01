// Percentages in the reveal text.
import { describe, expect, it } from "vitest";
import { amplitudeEffect, percentText } from "../src/experiments/pendulum/measure/analysis";

describe("percentages in the reveal", () => {
  it.each([
    [0.000476, "0.05"],
    [0.000952, "0.10"],
    [-0.012, "1.2"],
    [0.13174, "13.2"],
  ])("writes %f as %s", (fraction, text) => {
    expect(percentText(fraction)).toBe(text);
  });

  it("never shows an amplitude's effect as zero", () => {
    for (let degrees = 5; degrees <= 60; degrees++) {
      const { longer, gLow } = amplitudeEffect(degrees);
      expect(Number(percentText(longer))).toBeGreaterThan(0);
      expect(Number(percentText(gLow))).toBeGreaterThan(0);
    }
  });
});
