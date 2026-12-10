// The spring-mass prompts' answers and numbers, and what the Measure reveal works out.
import { describe, expect, it } from "vitest";
import { springMassDampedPeriodS, springMassPeriodS } from "@physicslab/physics-engine";
import { impliedSpringMass, fitSet } from "../src/experiments/spring-mass/measure/analysis";
import { freshState, initialState } from "../src/experiments/spring-mass/measure/memory";
import {
  isAnswer,
  promptAt,
  PROMPTS,
  simulatedPeriodS,
} from "../src/experiments/spring-mass/prediction/prompts";
import {
  addTrial,
  EMPTY_SESSION,
  hiddenTruth,
  SPRING_MASS_KG,
  type MeasureSetup,
} from "../src/lib/measurement/spring-mass-readings";
import { predictionT } from "../src/lib/i18n/spring-mass-prediction";

const prompt = (id: string) => {
  const found = PROMPTS.find((p) => p.id === id);
  if (!found) throw new Error(id);
  return found;
};

describe("spring-mass predictions", () => {
  it("computes each answer from the engine", () => {
    expect(PROMPTS.map((p) => p.correctOption())).toEqual(["double", "same", "shorter", "slightly"]);
    for (const p of PROMPTS) expect(isAnswer(p, p.correctOption()), p.id).toBe(true);
    expect(promptAt(PROMPTS.length)).toBe(PROMPTS[0]);
    expect(isAnswer(PROMPTS[0], "")).toBe(false);
  });

  it("times the simulated motion as the formula says, whatever the amplitude", () => {
    const { setup } = prompt("bigger-stretch");
    const formulaS = springMassPeriodS(setup.massKg, setup.stiffnessNPerM);
    for (const amplitudeM of [0.02, 0.1, 0.4]) {
      expect(simulatedPeriodS({ ...setup, amplitudeM })).toBeCloseTo(formulaS, 6);
    }
  });

  it("states the periods the engine gives", () => {
    const { setup, evidence } = prompt("damping");
    const { values } = evidence();
    expect(values.periodAfter).toBe(
      springMassDampedPeriodS(setup.massKg, setup.stiffnessNPerM, setup.dampingKgPerS).toFixed(3),
    );
    expect(values.percent).toBe("1.3");
  });

  it("fills every placeholder of every question and its evidence", () => {
    for (const p of PROMPTS) {
      const { key, values } = p.evidence();
      for (const text of [
        predictionT(p.questionKey, p.questionValues),
        predictionT(key, values),
      ]) {
        expect(text, p.id).not.toMatch(/[{}]/);
      }
    }
  });
});

const setup: MeasureSetup = {
  seed: 7,
  noise: false,
  springMass: true,
  amplitudeM: 0.1,
  oscillations: 10,
};
const session = [0.1, 0.5, 1, 2, 3, 5].reduce(
  (so, mass) => addTrial(so, setup, mass),
  EMPTY_SESSION,
);

describe("spring-mass reveal", () => {
  it("recovers the spring's mass from the intercept without noise", () => {
    const { fit, estimate } = fitSet(session.trials);
    if (!fit.ok || !estimate) throw new Error("no fit");
    // The stopwatch still rounds to 0.01 s, which moves the intercept a little.
    expect(impliedSpringMass(fit, estimate).massKg).toBeCloseTo(SPRING_MASS_KG, 2);
    expect(estimate.value / hiddenTruth(setup).stiffnessNPerM).toBeCloseTo(1, 2);
  });

  it("calls the mass rough when the intercept is within twice its uncertainty", () => {
    const { fit, estimate } = fitSet(session.trials);
    if (!fit.ok || !estimate) throw new Error("no fit");
    const half = { ...fit, interceptSe: Math.abs(fit.intercept) / 2 };
    expect(impliedSpringMass(half, estimate).rough).toBe(true);
    expect(impliedSpringMass({ ...half, interceptSe: half.interceptSe / 2 }, estimate).rough).toBe(
      false,
    );
  });

  it("keeps a session for the same link, and starts afresh for another", () => {
    const first = initialState("?v=1&mode=measure&seed=5");
    expect(first).toEqual(freshState({ ...setup, seed: 5, noise: true }));
    expect(initialState("?v=1&mode=measure&seed=5&spring=0").setup.springMass).toBe(false);
  });
});
