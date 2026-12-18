// The single source for circuit defaults, limits and validation (docs/validation/circuit.md).
import * as z from "zod/mini";
import { clampedParam } from "../../lib/params";

/** Limits and defaults, in the units the user sees. The defaults are the hand example of the note. */
export const PARAM_SPECS = {
  sourceVoltageV: { min: 0, max: 12, defaultValue: 6 },
  resistor1Ohm: { min: 10, max: 1000, defaultValue: 20 },
  resistor2Ohm: { min: 10, max: 1000, defaultValue: 30 },
} as const;

export type ParamName = keyof typeof PARAM_SPECS;
export const PARAM_NAMES = Object.keys(PARAM_SPECS) as ParamName[];

export const SLIDER_STEPS: Record<ParamName, number> = {
  sourceVoltageV: 0.5,
  resistor1Ohm: 5,
  resistor2Ohm: 5,
};

export type Params = Record<ParamName, number>;

export function parseParams(input: Partial<Record<ParamName, unknown>>): Params {
  return Object.fromEntries(
    PARAM_NAMES.map((name) => [name, clampedParam(PARAM_SPECS[name]).parse(input[name])]),
  ) as Params;
}

export const DEFAULT_PARAMS: Params = parseParams({});

/** One resistor, two one after the other, or two side by side. */
export const MODES = ["single", "series", "parallel"] as const;
export type Mode = (typeof MODES)[number];
export const modeSchema = z.catch(z.enum(MODES), "series");

/** The graph's voltages, volts: from zero to the source's largest, a volt apart. */
export const SWEEP_VOLTAGES_V: readonly number[] = Array.from(
  { length: PARAM_SPECS.sourceVoltageV.max + 1 },
  (_, i) => i,
);

export const circuitExperiment = {
  id: "circuit",
  /** Bump when the meaning of a parameter changes; it is written into shared URLs. */
  version: 1,
} as const;
