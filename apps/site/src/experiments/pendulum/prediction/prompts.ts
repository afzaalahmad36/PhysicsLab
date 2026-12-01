// Prediction prompts as data. Answers are computed from the engine, except where marked conceptual.
import { pendulumExactPeriodS, pendulumSmallAnglePeriodS } from "@physicslab/physics-engine";
import { formatNumber } from "../../../lib/format";
import type { PredictionKey } from "../../../lib/i18n/pendulum-prediction";
import { DEFAULT_PARAMS, type Params } from "../definition";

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
  /** In percentage points. */
  tolerance: number;
  correctValue(): number;
}

export type Prompt = ChoicePrompt | NumberPrompt;

/** Two periods are enough to watch. */
const swing = (lengthM: number, amplitudeDeg: number): Params => ({
  ...DEFAULT_PARAMS,
  lengthM,
  amplitudeDeg,
  periods: 2,
});

const periodS = ({ lengthM, gravityMps2, amplitudeDeg }: Params) =>
  pendulumExactPeriodS(lengthM, gravityMps2, (amplitudeDeg * Math.PI) / 180);
const seconds = (value: number) => formatNumber(value, 3);

const options = (prefix: "length" | "mass" | "swing", ids: string[]) =>
  ids.map((id) => ({ id, labelKey: `${prefix}.${id}` as PredictionKey }));

const short = swing(0.5, 5);
const long = swing(2, 5);

const quadrupleLength: ChoicePrompt = {
  id: "four-times-longer",
  type: "choice",
  questionKey: "length.question",
  explanationKey: "length.explanation",
  setup: long,
  options: options("length", ["half", "same", "double", "four"]),
  correctOption: () => {
    const ratio = periodS(long) / periodS(short);
    const named = [
      ["half", 0.5],
      ["same", 1],
      ["double", 2],
      ["four", 4],
    ] as const;
    const match = named.find(([, value]) => Math.abs(ratio - value) < 1e-9);
    if (!match) throw new Error(`Period ratio ${ratio} matches no option`);
    return match[0];
  },
  evidence: () => [
    {
      key: "length.evidence",
      values: { before: seconds(periodS(short)), after: seconds(periodS(long)) },
    },
  ],
};

const heavierBob: ChoicePrompt = {
  id: "heavier-bob",
  type: "choice",
  conceptual: true,
  questionKey: "mass.question",
  explanationKey: "mass.explanation",
  setup: swing(1, 30),
  options: options("mass", ["longer", "same", "shorter"]),
  // Mass is not a parameter of the model (docs/validation/pendulum.md).
  correctOption: () => "same",
  evidence: () => [{ key: "mass.evidence", values: {} }],
};

const wide = swing(1, 60);
const narrow = swing(1, 5);
const smallAnglePeriodS = () => pendulumSmallAnglePeriodS(wide.lengthM, wide.gravityMps2);

const biggerSwing: ChoicePrompt = {
  id: "bigger-swing",
  type: "choice",
  questionKey: "swing.question",
  explanationKey: "swing.explanation",
  setup: wide,
  options: options("swing", ["slightly", "same", "twice", "shorter"]),
  correctOption: () => {
    const longer = periodS(wide) / smallAnglePeriodS() - 1;
    if (Math.abs(longer) < 1e-6) return "same";
    if (longer < 0) return "shorter";
    return longer < 0.5 ? "slightly" : "twice";
  },
  evidence: () => [
    {
      key: "swing.evidence",
      values: {
        small: seconds(smallAnglePeriodS()),
        exact: seconds(periodS(wide)),
        percent: formatNumber((periodS(wide) / smallAnglePeriodS() - 1) * 100, 1),
      },
    },
  ],
};

const howMuchLonger: NumberPrompt = {
  id: "how-much-longer",
  type: "number",
  questionKey: "percent.question",
  explanationKey: "percent.explanation",
  setup: wide,
  tolerance: 1,
  correctValue: () => (periodS(wide) / periodS(narrow) - 1) * 100,
  evidence: () => [
    {
      key: "percent.evidence",
      values: { small: seconds(periodS(narrow)), large: seconds(periodS(wide)) },
    },
  ],
};

export const PROMPTS: readonly [Prompt, ...Prompt[]] = [
  quadrupleLength,
  heavierBob,
  biggerSwing,
  howMuchLonger,
];

export const promptAt = (index: number): Prompt => PROMPTS[index % PROMPTS.length] ?? PROMPTS[0];

const MAX_PERCENT = 1000;

/** Whether `answer` can be committed: a listed option, or a sensible number. */
export function isAnswer(prompt: Prompt, answer: string): boolean {
  if (prompt.type === "choice") return prompt.options.some((option) => option.id === answer);
  const value = Number(answer);
  return answer.trim() !== "" && Number.isFinite(value) && value >= 0 && value <= MAX_PERCENT;
}

export function isCorrect(prompt: Prompt, answer: string): boolean {
  if (!isAnswer(prompt, answer)) return false;
  if (prompt.type === "choice") return answer === prompt.correctOption();
  return Math.abs(Number(answer) - prompt.correctValue()) <= prompt.tolerance;
}
