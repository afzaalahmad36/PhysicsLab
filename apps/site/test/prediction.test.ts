// Prompts, checker and flow. Computed answers are compared with a numerical simulation.
import { projectileModel, simulate } from "@physicslab/physics-engine";
import { describe, expect, it } from "vitest";
import {
  DEFAULT_PARAMS,
  PARAM_NAMES,
  parseParams,
  type Params,
} from "../src/experiments/projectile/definition";
import { isAnswer, isCorrect } from "../src/experiments/projectile/prediction/check";
import {
  PROMPTS,
  type ChoicePrompt,
  type NumberPrompt,
} from "../src/experiments/projectile/prediction/prompts";
import {
  commit,
  observed,
  promptAt,
  startPrediction,
} from "../src/experiments/projectile/prediction/state";
import { toEngineParams } from "../src/experiments/projectile/run";
import { predictionT } from "../src/lib/i18n/prediction";

function simulatedRangeM(params: Params): number {
  const trace = simulate(projectileModel, toEngineParams(params), {
    solver: "rk4",
    dt: 0.001,
    tMax: 60,
  });
  return trace.events[0]?.state.xM ?? Number.NaN;
}

const byId = <T>(id: string) => PROMPTS.find((p) => p.id === id) as T;
const speed = byId<ChoicePrompt>("double-speed");
const angle = byId<ChoicePrompt>("best-angle");
const mass = byId<ChoicePrompt>("heavier-ball");
const guess = byId<NumberPrompt>("range-guess");

describe("prompts", () => {
  it("has at least three, with unique ids and both answer types", () => {
    expect(PROMPTS.length).toBeGreaterThanOrEqual(3);
    expect(new Set(PROMPTS.map((p) => p.id)).size).toBe(PROMPTS.length);
    expect(new Set(PROMPTS.map((p) => p.type))).toEqual(new Set(["choice", "number"]));
  });

  it("uses setups within the lab's limits", () => {
    for (const prompt of PROMPTS) {
      for (const params of [prompt.setup, ...prompt.compare]) {
        expect(parseParams(params)).toEqual(params);
        expect(Object.keys(params).sort()).toEqual([...PARAM_NAMES].sort());
      }
    }
  });

  it("double speed: four times the range", () => {
    const [before] = speed.compare;
    if (!before) throw new Error("Missing comparison run");
    expect(speed.setup.speedMps).toBe(2 * before.speedMps);
    expect(simulatedRangeM(speed.setup) / simulatedRangeM(before)).toBeCloseTo(4, 8);
    expect(speed.correctOption()).toBe("x4");
  });

  it("best angle: 45°, which beats every other option in simulation", () => {
    expect(angle.correctOption()).toBe("45");
    const at = (angleDeg: number) => simulatedRangeM({ ...angle.setup, angleDeg });
    for (const option of angle.options.filter((o) => o.id !== "45")) {
      expect(at(Number(option.id))).toBeLessThan(at(45));
    }
  });

  it("heavier ball is marked conceptual and states both cases", () => {
    expect(mass.conceptual).toBe(true);
    expect(mass.correctOption()).toBe("same");
    expect(predictionT(mass.questionKey)).toContain("no air resistance");
    const explanation = predictionT(mass.explanationKey);
    expect(explanation).toContain("mass cancels");
    expect(explanation).toMatch(/air resistance.*size, shape and density/);
    // The model really has no mass.
    expect(Object.keys(toEngineParams(DEFAULT_PARAMS))).not.toContain("massKg");
  });

  it("range guess: computed by the engine", () => {
    expect(guess.correctValue()).toBeCloseTo(simulatedRangeM(guess.setup), 7);
  });

  it("every computed choice names one of its options, and evidence is fully filled in", () => {
    for (const prompt of PROMPTS) {
      if (prompt.type === "choice") {
        expect(prompt.options.map((o) => o.id)).toContain(prompt.correctOption());
      }
      for (const item of prompt.evidence()) {
        expect(predictionT(item.key, item.values)).not.toMatch(/\{\w+\}/);
      }
    }
  });
});

describe("checker", () => {
  it("judges choices", () => {
    expect(isCorrect(speed, "x4")).toBe(true);
    expect(isCorrect(speed, "x2")).toBe(false);
    expect(isAnswer(speed, "x9")).toBe(false);
    expect(isAnswer(speed, "")).toBe(false);
  });

  it("judges numbers within the stated tolerance, inclusive at the edge", () => {
    const truth = guess.correctValue();
    expect(isCorrect(guess, String(truth))).toBe(true);
    expect(isCorrect(guess, String(truth + guess.toleranceM))).toBe(true);
    expect(isCorrect(guess, String(truth - guess.toleranceM + 0.001))).toBe(true);
    expect(isCorrect(guess, String(truth + guess.toleranceM + 0.001))).toBe(false);
  });

  it.each(["", " ", "abc", "-1", "Infinity", "1e99"])("does not accept %j as a number", (bad) => {
    expect(isAnswer(guess, bad)).toBe(false);
    expect(isCorrect(guess, bad)).toBe(false);
  });
});

describe("flow", () => {
  const start = startPrediction(0, DEFAULT_PARAMS);

  it("goes predict, observe, explain", () => {
    expect(start.phase).toBe("predict");
    const committed = commit(start, "x2");
    expect(committed).toMatchObject({ phase: "observe", answer: "x2" });
    expect(observed(committed)).toMatchObject({ phase: "explain", answer: "x2" });
  });

  it("needs a valid answer, and an answer cannot be changed", () => {
    expect(commit(start, "")).toBe(start);
    const committed = commit(start, "x2");
    expect(commit(committed, "x4")).toBe(committed);
  });

  it("cannot reach the explanation without committing", () => {
    expect(observed(start)).toBe(start);
  });

  it("cycles through the prompts", () => {
    expect(startPrediction(PROMPTS.length, DEFAULT_PARAMS).index).toBe(0);
    expect(promptAt(PROMPTS.length + 1)).toBe(PROMPTS[1]);
  });
});
