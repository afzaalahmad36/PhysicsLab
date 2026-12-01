// Pendulum prompts: answers computed from the engine, the checker and the phases.
import { describe, expect, it } from "vitest";
import {
  isAnswer,
  isCorrect,
  PROMPTS,
  promptAt,
} from "../src/experiments/pendulum/prediction/prompts";
import { commitAnswer, newQuestion, observed } from "../src/experiments/pendulum/question";
import { DEFAULT_PARAMS, parseParams } from "../src/experiments/pendulum/definition";
import { predictionT } from "../src/lib/i18n/pendulum-prediction";

const [length, mass, swing, percent] = PROMPTS;

describe("prompts", () => {
  it("has four, each with a setup within the lab's limits", () => {
    expect(PROMPTS).toHaveLength(4);
    expect(new Set(PROMPTS.map((p) => p.id)).size).toBe(4);
    for (const prompt of PROMPTS) expect(parseParams(prompt.setup)).toEqual(prompt.setup);
    expect(promptAt(4)).toBe(length);
  });

  it("computes: four times the length doubles the period", () => {
    expect(length.type === "choice" && length.correctOption()).toBe("double");
    expect(length.evidence()[0]?.values).toEqual({ before: "1.419", after: "2.838" });
  });

  it("marks the mass question as conceptual", () => {
    expect(mass?.type === "choice" && mass.conceptual).toBe(true);
    expect(mass?.type === "choice" && mass.correctOption()).toBe("same");
  });

  it("computes: a 60° swing takes slightly longer than the small-angle formula", () => {
    expect(swing?.type === "choice" && swing.correctOption()).toBe("slightly");
    expect(swing?.evidence()[0]?.values).toEqual({ small: "2.006", exact: "2.153", percent: "7.3" });
  });

  it("computes: 60° against 5° is about 7.3% longer, accepted within 1 point", () => {
    if (percent?.type !== "number") throw new Error("expected a number question");
    expect(percent.correctValue()).toBeCloseTo(7.267, 2);
    for (const good of ["7.3", "6.3", "8.2"]) expect(isCorrect(percent, good)).toBe(true);
    for (const bad of ["6.2", "8.4", "0"]) expect(isCorrect(percent, bad)).toBe(false);
  });

  it("refuses answers that are not options or sensible numbers", () => {
    expect(isAnswer(length, "double")).toBe(true);
    expect(isAnswer(length, "triple")).toBe(false);
    for (const bad of ["", " ", "abc", "-1", "1e9"]) {
      expect(isAnswer(promptAt(3), bad)).toBe(false);
    }
  });

  it("has text for every key it uses", () => {
    for (const prompt of PROMPTS) {
      const keys = [
        prompt.questionKey,
        prompt.explanationKey,
        ...prompt.evidence().map((e) => e.key),
        ...(prompt.type === "choice" ? prompt.options.map((o) => o.labelKey) : []),
      ];
      for (const key of keys) expect(predictionT(key), key).toBeTruthy();
    }
  });
});

describe("phases", () => {
  const asked = newQuestion(2, DEFAULT_PARAMS);

  it("goes predict, observe, explain, and an answer cannot be changed", () => {
    expect(asked.phase).toBe("predict");
    expect(observed(asked)).toBe(asked);
    expect(commitAnswer(asked, "")).toBe(asked);
    const committed = commitAnswer(asked, "same");
    expect(committed).toMatchObject({ phase: "observe", answer: "same" });
    expect(commitAnswer(committed, "slightly")).toBe(committed);
    expect(observed(committed).phase).toBe("explain");
  });
});
