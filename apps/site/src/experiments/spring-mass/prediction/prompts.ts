// Prediction prompts as data. Every answer is computed from the engine.
import {
  simulate,
  springMassDampedPeriodS,
  springMassModel,
  springMassPeriodS,
} from "@physicslab/physics-engine";
import { formatNumber } from "../../../lib/format";
import type { SpringPredictionKey } from "../../../lib/i18n/spring-mass-prediction";
import { DEFAULT_PARAMS, type Params } from "../definition";

export interface Prompt {
  id: string;
  questionKey: SpringPredictionKey;
  /** The setup values the question names. */
  questionValues: Record<string, string | number>;
  explanationKey: SpringPredictionKey;
  /** The run the student watches. */
  setup: Params;
  options: { id: string; labelKey: SpringPredictionKey }[];
  correctOption(): string;
  /** What the run showed, in numbers. */
  evidence(): { key: SpringPredictionKey; values: Record<string, string | number> };
}

/** Two periods are enough to watch. */
const BASE: Params = { ...DEFAULT_PARAMS, periods: 2 };

const options = (prefix: "mass" | "stretch" | "stiffness" | "damping", ids: string[]) =>
  ids.map((id) => ({ id, labelKey: `${prefix}.${id}` as SpringPredictionKey }));

const seconds = (value: number) => formatNumber(value, 3);
const periodS = ({ massKg, stiffnessNPerM }: Params) => springMassPeriodS(massKg, stiffnessNPerM);

/**
 * The period of the simulated motion: the time between the first two downward crossings of
 * equilibrium. It uses no period formula, so an effect of the amplitude would show.
 */
export function simulatedPeriodS(params: Params): number {
  const trace = simulate(springMassModel, params, {
    solver: "rk4",
    dt: 0.001,
    tMax: 2 * periodS(params),
  });
  const x = trace.channels.xM as Float64Array;
  const crossings: number[] = [];
  for (let i = 1; i < x.length && crossings.length < 2; i++) {
    const before = x[i - 1] as number;
    const after = x[i] as number;
    if (before > 0 && after <= 0) {
      const from = trace.t[i - 1] as number;
      crossings.push(from + ((trace.t[i] as number) - from) * (before / (before - after)));
    }
  }
  return (crossings[1] as number) - (crossings[0] as number);
}

const lighter: Params = { ...BASE, massKg: 0.5 };
const heavier: Params = { ...BASE, massKg: 2 };

const fourTimesMass: Prompt = {
  id: "four-times-mass",
  questionKey: "mass.question",
  questionValues: { before: lighter.massKg, after: heavier.massKg },
  explanationKey: "mass.explanation",
  setup: heavier,
  options: options("mass", ["half", "same", "double", "four"]),
  correctOption: () => {
    const ratio = periodS(heavier) / periodS(lighter);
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
  evidence: () => ({
    key: "mass.evidence",
    values: {
      before: lighter.massKg,
      after: heavier.massKg,
      periodBefore: seconds(periodS(lighter)),
      periodAfter: seconds(periodS(heavier)),
    },
  }),
};

const small: Params = { ...BASE, amplitudeM: 0.1 };
const large: Params = { ...BASE, amplitudeM: 0.4 };

const biggerStretch: Prompt = {
  id: "bigger-stretch",
  questionKey: "stretch.question",
  questionValues: { before: small.amplitudeM, after: large.amplitudeM },
  explanationKey: "stretch.explanation",
  setup: large,
  options: options("stretch", ["longer", "same", "shorter"]),
  correctOption: () => {
    const change = simulatedPeriodS(large) / simulatedPeriodS(small) - 1;
    if (Math.abs(change) < 1e-9) return "same";
    return change > 0 ? "longer" : "shorter";
  },
  evidence: () => ({
    key: "stretch.evidence",
    values: {
      before: small.amplitudeM,
      after: large.amplitudeM,
      periodBefore: seconds(simulatedPeriodS(small)),
      periodAfter: seconds(simulatedPeriodS(large)),
    },
  }),
};

const soft: Params = { ...BASE, stiffnessNPerM: 20 };
const stiff: Params = { ...BASE, stiffnessNPerM: 80 };

const stifferSpring: Prompt = {
  id: "stiffer-spring",
  questionKey: "stiffness.question",
  questionValues: { before: soft.stiffnessNPerM, after: stiff.stiffnessNPerM },
  explanationKey: "stiffness.explanation",
  setup: stiff,
  options: options("stiffness", ["longer", "same", "shorter"]),
  correctOption: () => {
    const change = periodS(stiff) / periodS(soft) - 1;
    if (Math.abs(change) < 1e-9) return "same";
    return change > 0 ? "longer" : "shorter";
  },
  evidence: () => ({
    key: "stiffness.evidence",
    values: {
      before: soft.stiffnessNPerM,
      after: stiff.stiffnessNPerM,
      periodBefore: seconds(periodS(soft)),
      periodAfter: seconds(periodS(stiff)),
    },
  }),
};

const damped: Params = { ...BASE, dampingKgPerS: 1 };
const dampedPeriodS = () =>
  springMassDampedPeriodS(damped.massKg, damped.stiffnessNPerM, damped.dampingKgPerS);

const damping: Prompt = {
  id: "damping",
  questionKey: "damping.question",
  questionValues: { damping: damped.dampingKgPerS },
  explanationKey: "damping.explanation",
  setup: damped,
  options: options("damping", ["shorter", "same", "slightly", "twice"]),
  correctOption: () => {
    const longer = dampedPeriodS() / periodS(damped) - 1;
    if (Math.abs(longer) < 1e-9) return "same";
    if (longer < 0) return "shorter";
    return longer < 0.5 ? "slightly" : "twice";
  },
  evidence: () => ({
    key: "damping.evidence",
    values: {
      periodBefore: seconds(periodS(damped)),
      periodAfter: seconds(dampedPeriodS()),
      percent: formatNumber((dampedPeriodS() / periodS(damped) - 1) * 100, 1),
    },
  }),
};

export const PROMPTS: readonly [Prompt, ...Prompt[]] = [
  fourTimesMass,
  biggerStretch,
  stifferSpring,
  damping,
];

export const promptAt = (index: number): Prompt => PROMPTS[index % PROMPTS.length] ?? PROMPTS[0];

export const isAnswer = (prompt: Prompt, answer: string): boolean =>
  prompt.options.some((option) => option.id === answer);
