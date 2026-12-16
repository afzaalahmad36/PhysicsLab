// Prediction prompts as data. Every answer is computed from the engine. A locked question shows still water,
// so nothing on the page gives the answer away.
import { ripplePoint, rippleQuantities } from "@physicslab/physics-engine";
import { formatNumber } from "../../../lib/format";
import type { RipplePredictionKey } from "../../../lib/i18n/ripple-prediction";
import { DEFAULT_PARAMS, type Mode, type Params } from "../definition";
import { probeKind } from "../results";
import { runRipple } from "../run";

export interface Prompt {
  id: string;
  questionKey: RipplePredictionKey;
  /** The setup values the question names. */
  questionValues: Record<string, string | number>;
  explanationKey: RipplePredictionKey;
  /** The lab mode and setup the student watches. */
  mode: Exclude<Mode, "measure">;
  setup: Params;
  options: { id: string; labelKey: RipplePredictionKey }[];
  correctOption(): string;
  /** What the run showed, in numbers. */
  evidence(): { key: RipplePredictionKey; values: Record<string, string | number> };
}

const options = (prefix: "wavelength" | "separation" | "phase" | "point", ids: string[]) =>
  ids.map((id) => ({ id, labelKey: `${prefix}.${id}` as RipplePredictionKey }));

const BASE: Params = DEFAULT_PARAMS;
const nodalLines = (p: Params) => rippleQuantities(runRipple(p).wave).nodalPathDifferencesM.length;
const trend = (before: number, after: number): string =>
  after > before ? "more" : after < before ? "fewer" : "same";

const shortWave: Params = { ...BASE, wavelengthCm: 2 };
const longWave: Params = { ...BASE, wavelengthCm: 4 };

const longerWavelength: Prompt = {
  id: "longer-wavelength",
  questionKey: "wavelength.question",
  questionValues: { d: BASE.separationCm, before: shortWave.wavelengthCm, after: longWave.wavelengthCm },
  explanationKey: "wavelength.explanation",
  mode: "ripples",
  setup: longWave,
  options: options("wavelength", ["more", "fewer", "same"]),
  correctOption: () => trend(nodalLines(shortWave), nodalLines(longWave)),
  evidence: () => ({
    key: "wavelength.evidence",
    values: {
      before: shortWave.wavelengthCm,
      after: longWave.wavelengthCm,
      linesBefore: nodalLines(shortWave),
      linesAfter: nodalLines(longWave),
    },
  }),
};

const close: Params = { ...BASE, separationCm: 10 };
const apart: Params = { ...BASE, separationCm: 20 };

const widerSources: Prompt = {
  id: "wider-sources",
  questionKey: "separation.question",
  questionValues: { wavelength: BASE.wavelengthCm, before: close.separationCm, after: apart.separationCm },
  explanationKey: "separation.explanation",
  mode: "ripples",
  setup: apart,
  options: options("separation", ["more", "fewer", "same"]),
  correctOption: () => trend(nodalLines(close), nodalLines(apart)),
  evidence: () => ({
    key: "separation.evidence",
    values: {
      before: close.separationCm,
      after: apart.separationCm,
      linesBefore: nodalLines(close),
      linesAfter: nodalLines(apart),
    },
  }),
};

/** A point on the middle line, the same distance from both sources. */
const opposite: Params = { ...BASE, phaseDeg: 180, probeXCm: 0, probeYCm: 15 };
const middle = () => runRipple(opposite).probe;

const oppositePhase: Prompt = {
  id: "opposite-phase",
  questionKey: "phase.question",
  questionValues: {},
  explanationKey: "phase.explanation",
  mode: "ripples",
  setup: opposite,
  options: options("phase", ["maximum", "minimum", "between"]),
  correctOption: () => probeKind(middle().phaseDifferenceCycles),
  evidence: () => ({
    key: "phase.evidence",
    values: { cycles: formatNumber(middle().phaseDifferenceCycles, 2) },
  }),
};

/** 12.5 cm from source 1 and 7.5 cm from source 2 (the note's hand example). */
const point: Params = { ...BASE, probeXCm: 5, probeYCm: 7.5 };
const at = () => {
  const run = runRipple(point);
  return ripplePoint(run.wave, point.probeXCm / 100, point.probeYCm / 100);
};
const cm = (valueM: number) => formatNumber(100 * valueM, 1);

const chosenPoint: Prompt = {
  id: "chosen-point",
  questionKey: "point.question",
  questionValues: { r1: cm(at().distance1M), r2: cm(at().distance2M), wavelength: point.wavelengthCm },
  explanationKey: "point.explanation",
  mode: "ripples",
  setup: point,
  options: options("point", ["maximum", "minimum", "between"]),
  correctOption: () => probeKind(at().phaseDifferenceCycles),
  evidence: () => ({
    key: "point.evidence",
    values: {
      difference: cm(Math.abs(at().pathDifferenceM)),
      wavelengths: formatNumber(Math.abs(at().phaseDifferenceCycles), 1),
    },
  }),
};

export const PROMPTS: readonly [Prompt, ...Prompt[]] = [
  longerWavelength,
  widerSources,
  oppositePhase,
  chosenPoint,
];

export const promptAt = (index: number): Prompt => PROMPTS[index % PROMPTS.length] ?? PROMPTS[0];

export const isAnswer = (prompt: Prompt, answer: string): boolean =>
  prompt.options.some((option) => option.id === answer);
