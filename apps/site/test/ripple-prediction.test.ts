// The ripple tank prompts' answers and numbers: every answer is computed from the engine.
import { describe, expect, it } from "vitest";
import { MODES, parseParams } from "../src/experiments/ripple/definition";
import { isAnswer, promptAt, PROMPTS } from "../src/experiments/ripple/prediction/prompts";
import { predictionT, ripplePrediction } from "../src/lib/i18n/ripple-prediction";

const prompt = (id: string) => {
  const found = PROMPTS.find((p) => p.id === id);
  if (!found) throw new Error(id);
  return found;
};

describe("ripple tank predictions", () => {
  it("computes each answer from the engine", () => {
    expect(PROMPTS.map((p) => p.correctOption())).toEqual(["fewer", "more", "minimum", "minimum"]);
    for (const p of PROMPTS) expect(isAnswer(p, p.correctOption()), p.id).toBe(true);
    expect(promptAt(PROMPTS.length)).toBe(PROMPTS[0]);
    expect(isAnswer(PROMPTS[0], "")).toBe(false);
  });

  it("states the numbers the engine gives", () => {
    expect(prompt("longer-wavelength").evidence().values).toMatchObject({ linesBefore: 10, linesAfter: 4 });
    expect(prompt("wider-sources").evidence().values).toMatchObject({ linesBefore: 10, linesAfter: 20 });
    expect(prompt("opposite-phase").evidence().values).toEqual({ cycles: "0.50" });
    expect(prompt("chosen-point").questionValues).toEqual({ r1: "12.5", r2: "7.5", wavelength: 2 });
    expect(prompt("chosen-point").evidence().values).toEqual({ difference: "5.0", wavelengths: "2.5" });
  });

  it("every prompt runs in a mode the lab has, with a setup on its scales", () => {
    for (const p of PROMPTS) {
      expect(MODES).toContain(p.mode);
      expect(p.mode).not.toBe("measure");
      expect(parseParams(p.setup)).toEqual(p.setup);
    }
  });

  it("has a question, an explanation and a label for every key the prompts use", () => {
    for (const p of PROMPTS) {
      expect(ripplePrediction[p.questionKey]).toBeTruthy();
      expect(ripplePrediction[p.explanationKey]).toBeTruthy();
      expect(ripplePrediction[p.evidence().key]).toBeTruthy();
      for (const option of p.options) expect(predictionT(option.labelKey)).toBeTruthy();
    }
  });
});
