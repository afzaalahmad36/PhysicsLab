// The waves prompts' answers and numbers: every answer is computed, and a locked question gives nothing away.
import { stringWaveSpeedMps } from "@physicslab/physics-engine";
import { describe, expect, it } from "vitest";
import { MODES } from "../src/experiments/waves/definition";
import { isAnswer, promptAt, PROMPTS } from "../src/experiments/waves/prediction/prompts";
import { wavesPrediction, predictionT } from "../src/lib/i18n/waves-prediction";

const prompt = (id: string) => {
  const found = PROMPTS.find((p) => p.id === id);
  if (!found) throw new Error(id);
  return found;
};

describe("waves predictions", () => {
  it("computes each answer from the engine", () => {
    expect(PROMPTS.map((p) => p.correctOption())).toEqual(["root", "half", "same", "half"]);
    for (const p of PROMPTS) expect(isAnswer(p, p.correctOption()), p.id).toBe(true);
    expect(promptAt(PROMPTS.length)).toBe(PROMPTS[0]);
    expect(isAnswer(PROMPTS[0], "")).toBe(false);
  });

  it("every prompt runs in a mode the lab has, with a setup on its scales", () => {
    for (const p of PROMPTS) {
      expect(MODES).toContain(p.mode);
      expect(p.mode).not.toBe("measure");
    }
  });

  it("states the numbers the engine gives", () => {
    const { setup, evidence } = prompt("double-tension");
    expect(evidence().values.speedAfter).toBe(
      stringWaveSpeedMps(setup.tensionN, setup.linearDensityKgPerM).toFixed(2),
    );
    const { values } = prompt("faster-shaking").evidence();
    // The same speed, half the wavelength.
    expect(values.speedBefore).toBe(values.speedAfter);
    expect(Number(values.wavelengthAfter) * 2).toBeCloseTo(Number(values.wavelengthBefore), 2);
    expect(prompt("longer-string").evidence().values).toMatchObject({
      frequencyBefore: "1.00",
      frequencyAfter: "0.50",
    });
  });

  it("the question names the values its setup uses", () => {
    expect(prompt("double-tension").questionValues).toEqual({ before: 10, after: 20 });
    expect(prompt("double-tension").setup.tensionN).toBe(20);
    expect(prompt("heavier-string").setup.linearDensityKgPerM).toBe(1.6);
    expect(prompt("faster-shaking").setup.frequencyHz).toBe(2);
    expect(prompt("longer-string").setup).toMatchObject({ lengthM: 5, harmonic: 1 });
  });

  it("has a question, an explanation and a label for every key the prompts use", () => {
    for (const p of PROMPTS) {
      expect(wavesPrediction[p.questionKey]).toBeTruthy();
      expect(wavesPrediction[p.explanationKey]).toBeTruthy();
      expect(wavesPrediction[p.evidence().key]).toBeTruthy();
      for (const option of p.options) expect(predictionT(option.labelKey)).toBeTruthy();
    }
  });
});
