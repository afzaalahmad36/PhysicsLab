// The circuit prompts' answers and numbers: every answer is computed from the engine.
import { describe, expect, it } from "vitest";
import { MODES, parseParams } from "../src/experiments/circuit/definition";
import { isAnswer, promptAt, PROMPTS } from "../src/experiments/circuit/prediction/prompts";
import { circuitPrediction, predictionT } from "../src/lib/i18n/circuit-prediction";

const prompt = (id: string) => {
  const found = PROMPTS.find((p) => p.id === id);
  if (!found) throw new Error(id);
  return found;
};

describe("circuit predictions", () => {
  it("computes each answer from the engine", () => {
    expect(PROMPTS.map((p) => p.correctOption())).toEqual(["double", "smaller", "less", "second"]);
    for (const p of PROMPTS) expect(isAnswer(p, p.correctOption()), p.id).toBe(true);
    expect(promptAt(PROMPTS.length)).toBe(PROMPTS[0]);
    expect(isAnswer(PROMPTS[0], "")).toBe(false);
  });

  it("states the numbers the engine gives (the hand example in docs/validation/circuit.md)", () => {
    expect(prompt("doubled-voltage").evidence().values).toEqual({
      before: 6,
      after: 12,
      currentBefore: "0.300 A",
      currentAfter: "0.600 A",
    });
    expect(prompt("second-in-series").evidence().values).toEqual({
      currentBefore: "0.300 A",
      total: "50.0 Ω",
      currentAfter: "0.120 A",
    });
    expect(prompt("second-in-parallel").evidence().values).toEqual({ r1: 20, r2: 30, total: "12.0 Ω", sum: "50.0 Ω" });
    expect(prompt("series-power").evidence().values).toEqual({
      current: "0.120 A",
      r1: 20,
      r2: 30,
      power1: "0.288 W",
      power2: "0.432 W",
    });
  });

  it("every prompt runs in a layout the lab has, with a setup on its scales", () => {
    for (const p of PROMPTS) {
      expect(MODES).toContain(p.mode);
      expect(parseParams(p.setup)).toEqual(p.setup);
    }
  });

  it("has a question, an explanation and a label for every key the prompts use", () => {
    for (const p of PROMPTS) {
      expect(circuitPrediction[p.questionKey]).toBeTruthy();
      expect(circuitPrediction[p.explanationKey]).toBeTruthy();
      expect(circuitPrediction[p.evidence().key]).toBeTruthy();
      for (const option of p.options) expect(predictionT(option.labelKey, p.questionValues)).toBeTruthy();
    }
  });

  it("gives every option a distinct label, with its numbers filled in", () => {
    for (const p of PROMPTS) {
      const labels = p.options.map((o) => predictionT(o.labelKey, p.questionValues));
      expect(new Set(labels).size, p.id).toBe(labels.length);
      for (const label of labels) expect(label).not.toContain("{");
    }
  });
});
