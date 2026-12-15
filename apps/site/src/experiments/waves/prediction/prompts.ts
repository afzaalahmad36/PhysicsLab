// Prediction prompts as data. Every answer is computed from the engine. Every question is about a quantity
// that the string drawn at t = 0 does not show, so a locked question gives nothing away.
import {
  fixedStringQuantities,
  stringWaveSpeedMps,
  travellingWaveQuantities,
} from "@physicslab/physics-engine";
import { formatNumber } from "../../../lib/format";
import type { WavesPredictionKey } from "../../../lib/i18n/waves-prediction";
import { DEFAULT_PARAMS, type Mode, type Params } from "../definition";

export interface Prompt {
  id: string;
  questionKey: WavesPredictionKey;
  /** The setup values the question names. */
  questionValues: Record<string, string | number>;
  explanationKey: WavesPredictionKey;
  /** The lab mode and setup the student watches. */
  mode: Exclude<Mode, "measure">;
  setup: Params;
  options: { id: string; labelKey: WavesPredictionKey }[];
  correctOption(): string;
  /** What the run showed, in numbers. */
  evidence(): { key: WavesPredictionKey; values: Record<string, string | number> };
}

const options = (prefix: "tension" | "density" | "frequency" | "length", ids: string[]) =>
  ids.map((id) => ({ id, labelKey: `${prefix}.${id}` as WavesPredictionKey }));

const BASE: Params = DEFAULT_PARAMS;
const speed = ({ tensionN, linearDensityKgPerM }: Params) =>
  stringWaveSpeedMps(tensionN, linearDensityKgPerM);
const num = (value: number) => formatNumber(value, 2);

/** The option whose number is the ratio, or an error: a question must have exactly one right answer. */
function named(ratio: number, choices: readonly (readonly [string, number])[]): string {
  const match = choices.find(([, value]) => Math.abs(ratio - value) < 1e-9);
  if (!match) throw new Error(`Ratio ${ratio} matches no option`);
  return match[0];
}

const tensionBefore: Params = { ...BASE, tensionN: 10 };
const tensionAfter: Params = { ...BASE, tensionN: 20 };

const doubleTension: Prompt = {
  id: "double-tension",
  questionKey: "tension.question",
  questionValues: { before: tensionBefore.tensionN, after: tensionAfter.tensionN },
  explanationKey: "tension.explanation",
  mode: "travelling",
  setup: tensionAfter,
  options: options("tension", ["same", "root", "double", "four"]),
  correctOption: () =>
    named(speed(tensionAfter) / speed(tensionBefore), [
      ["same", 1],
      ["root", Math.SQRT2],
      ["double", 2],
      ["four", 4],
    ]),
  evidence: () => ({
    key: "tension.evidence",
    values: {
      before: tensionBefore.tensionN,
      after: tensionAfter.tensionN,
      speedBefore: num(speed(tensionBefore)),
      speedAfter: num(speed(tensionAfter)),
    },
  }),
};

const lightString: Params = { ...BASE, linearDensityKgPerM: 0.4 };
const heavyString: Params = { ...BASE, linearDensityKgPerM: 1.6 };

const heavierString: Prompt = {
  id: "heavier-string",
  questionKey: "density.question",
  questionValues: { before: lightString.linearDensityKgPerM, after: heavyString.linearDensityKgPerM },
  explanationKey: "density.explanation",
  mode: "travelling",
  setup: heavyString,
  options: options("density", ["half", "quarter", "same", "double"]),
  correctOption: () =>
    named(speed(heavyString) / speed(lightString), [
      ["half", 0.5],
      ["quarter", 0.25],
      ["same", 1],
      ["double", 2],
    ]),
  evidence: () => ({
    key: "density.evidence",
    values: {
      before: lightString.linearDensityKgPerM,
      after: heavyString.linearDensityKgPerM,
      speedBefore: num(speed(lightString)),
      speedAfter: num(speed(heavyString)),
    },
  }),
};

const slow: Params = { ...BASE, frequencyHz: 1 };
const fast: Params = { ...BASE, frequencyHz: 2 };
const quantities = (p: Params) =>
  travellingWaveQuantities({
    tensionN: p.tensionN,
    linearDensityKgPerM: p.linearDensityKgPerM,
    amplitudeM: p.amplitudeM,
    frequencyHz: p.frequencyHz,
  });

const fasterShaking: Prompt = {
  id: "faster-shaking",
  questionKey: "frequency.question",
  questionValues: { before: slow.frequencyHz, after: fast.frequencyHz },
  explanationKey: "frequency.explanation",
  mode: "travelling",
  setup: fast,
  options: options("frequency", ["same", "double", "half"]),
  correctOption: () =>
    named(quantities(fast).speedMps / quantities(slow).speedMps, [
      ["same", 1],
      ["double", 2],
      ["half", 0.5],
    ]),
  evidence: () => ({
    key: "frequency.evidence",
    values: {
      before: slow.frequencyHz,
      after: fast.frequencyHz,
      speedBefore: num(quantities(slow).speedMps),
      speedAfter: num(quantities(fast).speedMps),
      wavelengthBefore: num(quantities(slow).wavelengthM),
      wavelengthAfter: num(quantities(fast).wavelengthM),
    },
  }),
};

const short: Params = { ...BASE, lengthM: 2.5, harmonic: 1 };
const long: Params = { ...BASE, lengthM: 5, harmonic: 1 };
const lowest = (p: Params) =>
  fixedStringQuantities({
    tensionN: p.tensionN,
    linearDensityKgPerM: p.linearDensityKgPerM,
    lengthM: p.lengthM,
    harmonic: p.harmonic,
    amplitudeM: p.amplitudeM,
  }).frequencyHz;

const longerString: Prompt = {
  id: "longer-string",
  questionKey: "length.question",
  questionValues: { before: short.lengthM, after: long.lengthM },
  explanationKey: "length.explanation",
  mode: "standing",
  setup: long,
  options: options("length", ["half", "same", "double"]),
  correctOption: () =>
    named(lowest(long) / lowest(short), [
      ["half", 0.5],
      ["same", 1],
      ["double", 2],
    ]),
  evidence: () => ({
    key: "length.evidence",
    values: {
      before: short.lengthM,
      after: long.lengthM,
      frequencyBefore: num(lowest(short)),
      frequencyAfter: num(lowest(long)),
    },
  }),
};

export const PROMPTS: readonly [Prompt, ...Prompt[]] = [
  doubleTension,
  heavierString,
  fasterShaking,
  longerString,
];

export const promptAt = (index: number): Prompt => PROMPTS[index % PROMPTS.length] ?? PROMPTS[0];

export const isAnswer = (prompt: Prompt, answer: string): boolean =>
  prompt.options.some((option) => option.id === answer);
