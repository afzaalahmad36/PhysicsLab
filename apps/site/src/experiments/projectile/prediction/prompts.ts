// Prediction prompts as data. Correct answers are computed from the engine, except where marked
// conceptual.
import { projectileRangeM } from "@physicslab/physics-engine";
import { formatNumber } from "../../../lib/format";
import type { PredictionKey } from "../../../lib/i18n/prediction";
import type { Params } from "../definition";
import { toEngineParams } from "../run";

export interface Evidence {
  key: PredictionKey;
  values: Record<string, string>;
}

interface BasePrompt {
  id: string;
  questionKey: PredictionKey;
  explanationKey: PredictionKey;
  /** The run the student watches. */
  setup: Params;
  /** Other runs drawn as dashed lines for comparison. */
  compare: Params[];
  /** What the run showed, in numbers. */
  evidence(): Evidence[];
}

export interface ChoicePrompt extends BasePrompt {
  type: "choice";
  options: { id: string; labelKey: PredictionKey }[];
  /** True when the answer follows from the model's assumptions and cannot be computed. */
  conceptual?: boolean;
  correctOption(): string;
}

export interface NumberPrompt extends BasePrompt {
  type: "number";
  toleranceM: number;
  correctValue(): number;
}

export type Prompt = ChoicePrompt | NumberPrompt;

const level = (speedMps: number, angleDeg: number): Params => ({
  speedMps,
  angleDeg,
  gravityMps2: 9.81,
  heightM: 0,
});

const rangeM = (params: Params) => projectileRangeM(toEngineParams(params));
const metres = (value: number) => formatNumber(value, 1);

const speedBefore = level(15, 45);
const speedAfter = level(30, 45);

const doubleSpeed: ChoicePrompt = {
  id: "double-speed",
  type: "choice",
  questionKey: "speed.question",
  explanationKey: "speed.explanation",
  setup: speedAfter,
  compare: [speedBefore],
  options: [1, 2, 3, 4].map((n) => ({ id: `x${n}`, labelKey: `speed.x${n}` as PredictionKey })),
  correctOption: () => {
    const ratio = rangeM(speedAfter) / rangeM(speedBefore);
    if (Math.abs(ratio - Math.round(ratio)) > 1e-9) {
      throw new Error(`Range ratio ${ratio} matches no option`);
    }
    return `x${Math.round(ratio)}`;
  },
  evidence: () => [
    {
      key: "speed.evidence",
      values: { before: metres(rangeM(speedBefore)), after: metres(rangeM(speedAfter)) },
    },
  ],
};

const ANGLES = [30, 45, 60, 90];
const atAngle = (angleDeg: number) => level(25, angleDeg);

const bestAngle: ChoicePrompt = {
  id: "best-angle",
  type: "choice",
  questionKey: "angle.question",
  explanationKey: "angle.explanation",
  setup: atAngle(45),
  compare: [atAngle(30), atAngle(60)],
  options: ANGLES.map((a) => ({ id: String(a), labelKey: `angle.${a}` as PredictionKey })),
  correctOption: () =>
    String(ANGLES.reduce((best, a) => (rangeM(atAngle(a)) > rangeM(atAngle(best)) ? a : best))),
  evidence: () =>
    ANGLES.map((a) => ({
      key: "angle.evidence",
      values: { angle: String(a), range: metres(rangeM(atAngle(a))) },
    })),
};

const heavierBall: ChoicePrompt = {
  id: "heavier-ball",
  type: "choice",
  conceptual: true,
  questionKey: "mass.question",
  explanationKey: "mass.explanation",
  setup: level(25, 45),
  compare: [],
  options: [
    { id: "farther", labelKey: "mass.farther" },
    { id: "same", labelKey: "mass.same" },
    { id: "shorter", labelKey: "mass.shorter" },
  ],
  // Mass is not a parameter of the ideal model (docs/validation/projectile.md).
  correctOption: () => "same",
  evidence: () => [{ key: "mass.evidence", values: {} }],
};

const guessSetup = level(30, 40);

const rangeGuess: NumberPrompt = {
  id: "range-guess",
  type: "number",
  questionKey: "guess.question",
  explanationKey: "guess.explanation",
  setup: guessSetup,
  compare: [],
  toleranceM: 5,
  correctValue: () => rangeM(guessSetup),
  evidence: () => [{ key: "guess.evidence", values: { range: metres(rangeM(guessSetup)) } }],
};

export const PROMPTS: readonly [Prompt, ...Prompt[]] = [
  doubleSpeed,
  bestAngle,
  heavierBall,
  rangeGuess,
];
