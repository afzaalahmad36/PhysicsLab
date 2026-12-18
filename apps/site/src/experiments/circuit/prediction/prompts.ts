// Prediction prompts as data. Every answer is computed from the engine. While a question is unanswered the
// diagram shows the resistors but no current, voltage or power, so nothing on the page gives the answer away.
import { circuitTotalResistanceOhm, solveCircuit } from "@physicslab/physics-engine";
import type { CircuitPredictionKey } from "../../../lib/i18n/circuit-prediction";
import { DEFAULT_PARAMS, type Mode, type Params } from "../definition";
import { amperes, ohms, watts } from "../results";
import { circuitOf } from "../run";

export interface Prompt {
  id: string;
  questionKey: CircuitPredictionKey;
  /** The setup values the question names. The options may use them too. */
  questionValues: Record<string, string | number>;
  explanationKey: CircuitPredictionKey;
  /** The layout and setup the lab shows once the answer is locked in. */
  mode: Mode;
  setup: Params;
  options: { id: string; labelKey: CircuitPredictionKey }[];
  correctOption(): string;
  /** What the engine gives, in numbers. */
  evidence(): { key: CircuitPredictionKey; values: Record<string, string | number> };
}

const options = (prefix: "voltage" | "series" | "parallel" | "power", ids: string[]) =>
  ids.map((id) => ({ id, labelKey: `${prefix}.${id}` as CircuitPredictionKey }));

const BASE: Params = DEFAULT_PARAMS;
const solve = (params: Params, mode: Mode) => solveCircuit(circuitOf(params, mode));
const trend = (before: number, after: number): string => (after > before ? "larger" : after < before ? "smaller" : "same");

// 1. The source voltage is doubled.
const low: Params = { ...BASE, sourceVoltageV: 6 };
const high: Params = { ...BASE, sourceVoltageV: 12 };
const ratio = () => solve(high, "single").totalCurrentA / solve(low, "single").totalCurrentA;

const doubledVoltage: Prompt = {
  id: "doubled-voltage",
  questionKey: "voltage.question",
  questionValues: { before: low.sourceVoltageV, after: high.sourceVoltageV, r: BASE.resistor1Ohm },
  explanationKey: "voltage.explanation",
  mode: "single",
  setup: high,
  options: options("voltage", ["double", "four", "same"]),
  correctOption: () => {
    const r = ratio();
    return Math.abs(r - 2) < 1e-9 ? "double" : Math.abs(r - 4) < 1e-9 ? "four" : "same";
  },
  evidence: () => ({
    key: "voltage.evidence",
    values: {
      before: low.sourceVoltageV,
      after: high.sourceVoltageV,
      currentBefore: amperes(solve(low, "single").totalCurrentA),
      currentAfter: amperes(solve(high, "single").totalCurrentA),
    },
  }),
};

// 2. A second resistor in series.
const secondInSeries: Prompt = {
  id: "second-in-series",
  questionKey: "series.question",
  questionValues: { r1: BASE.resistor1Ohm, r2: BASE.resistor2Ohm, v: BASE.sourceVoltageV },
  explanationKey: "series.explanation",
  mode: "series",
  setup: BASE,
  options: options("series", ["larger", "smaller", "same"]),
  correctOption: () => trend(solve(BASE, "single").totalCurrentA, solve(BASE, "series").totalCurrentA),
  evidence: () => ({
    key: "series.evidence",
    values: {
      currentBefore: amperes(solve(BASE, "single").totalCurrentA),
      total: ohms(solve(BASE, "series").totalResistanceOhm),
      currentAfter: amperes(solve(BASE, "series").totalCurrentA),
    },
  }),
};

// 3. A second resistor in parallel.
const totalKind = (totalOhm: number, r1: number, r2: number): string =>
  totalOhm < Math.min(r1, r2) - 1e-9 ? "less" : Math.abs(totalOhm - (r1 + r2)) < 1e-9 ? "sum" : "between";

const secondInParallel: Prompt = {
  id: "second-in-parallel",
  questionKey: "parallel.question",
  questionValues: { r1: BASE.resistor1Ohm, r2: BASE.resistor2Ohm, v: BASE.sourceVoltageV },
  explanationKey: "parallel.explanation",
  mode: "parallel",
  setup: BASE,
  options: options("parallel", ["less", "between", "sum"]),
  correctOption: () =>
    totalKind(circuitTotalResistanceOhm(circuitOf(BASE, "parallel")), BASE.resistor1Ohm, BASE.resistor2Ohm),
  evidence: () => ({
    key: "parallel.evidence",
    values: {
      r1: BASE.resistor1Ohm,
      r2: BASE.resistor2Ohm,
      total: ohms(circuitTotalResistanceOhm(circuitOf(BASE, "parallel"))),
      sum: ohms(BASE.resistor1Ohm + BASE.resistor2Ohm),
    },
  }),
};

// 4. In series, which resistor gets hotter. 20 Ω and 30 Ω.
const seriesPower: Prompt = {
  id: "series-power",
  questionKey: "power.question",
  questionValues: { r1: BASE.resistor1Ohm, r2: BASE.resistor2Ohm, v: BASE.sourceVoltageV },
  explanationKey: "power.explanation",
  mode: "series",
  setup: BASE,
  options: options("power", ["first", "second", "equal"]),
  correctOption: () => {
    const [a, b] = solve(BASE, "series").resistors;
    const p1 = a?.powerW ?? 0;
    const p2 = b?.powerW ?? 0;
    return Math.abs(p1 - p2) < 1e-12 ? "equal" : p1 > p2 ? "first" : "second";
  },
  evidence: () => {
    const solution = solve(BASE, "series");
    const [a, b] = solution.resistors;
    return {
      key: "power.evidence",
      values: {
        current: amperes(solution.totalCurrentA),
        r1: BASE.resistor1Ohm,
        r2: BASE.resistor2Ohm,
        power1: watts(a?.powerW ?? 0),
        power2: watts(b?.powerW ?? 0),
      },
    };
  },
};

export const PROMPTS: readonly [Prompt, ...Prompt[]] = [doubledVoltage, secondInSeries, secondInParallel, seriesPower];

export const promptAt = (index: number): Prompt => PROMPTS[index % PROMPTS.length] ?? PROMPTS[0];

export const isAnswer = (prompt: Prompt, answer: string): boolean =>
  prompt.options.some((option) => option.id === answer);
