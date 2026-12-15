// The single source for waves defaults, limits and validation (docs/validation/waves.md).
import * as z from "zod/mini";
import { clampedParam } from "../../lib/params";

/**
 * Limits and defaults, in the units the user sees. The string is a classroom rope: the travelling
 * window is 10 m wide, and the standing string is as long as the student chooses.
 */
export const PARAM_SPECS = {
  tensionN: { min: 1, max: 100, defaultValue: 10 },
  linearDensityKgPerM: { min: 0.05, max: 2, defaultValue: 0.4 },
  amplitudeM: { min: 0.01, max: 0.3, defaultValue: 0.1 },
  /** Travelling wave only. */
  frequencyHz: { min: 0.2, max: 3, defaultValue: 1 },
  /** Standing wave only: the length of the string, fixed at both ends. */
  lengthM: { min: 0.5, max: 10, defaultValue: 5 },
  /** Standing wave only: the harmonic n, a whole number. */
  harmonic: { min: 1, max: 8, defaultValue: 2 },
  /** Where the graph watches the string. */
  probeM: { min: 0, max: 10, defaultValue: 1 },
} as const;

export type ParamName = keyof typeof PARAM_SPECS;
export const PARAM_NAMES = Object.keys(PARAM_SPECS) as ParamName[];

export const SLIDER_STEPS: Record<ParamName, number> = {
  tensionN: 1,
  linearDensityKgPerM: 0.05,
  amplitudeM: 0.01,
  frequencyHz: 0.1,
  lengthM: 0.25,
  harmonic: 1,
  probeM: 0.1,
};

export type Params = Record<ParamName, number>;

export function parseParams(input: Partial<Record<ParamName, unknown>>): Params {
  const params = Object.fromEntries(
    PARAM_NAMES.map((name) => [name, clampedParam(PARAM_SPECS[name]).parse(input[name])]),
  ) as Params;
  return { ...params, harmonic: Math.round(params.harmonic) };
}

export const DEFAULT_PARAMS: Params = parseParams({});

export const MODES = ["travelling", "standing", "measure"] as const;
export type Mode = (typeof MODES)[number];
export const modeSchema = z.catch(z.enum(MODES), "travelling");

/** Which parameters each mode lets the student change. */
export const CONTROLS: Record<Mode, readonly ParamName[]> = {
  travelling: ["tensionN", "linearDensityKgPerM", "amplitudeM", "frequencyHz", "probeM"],
  standing: ["tensionN", "linearDensityKgPerM", "amplitudeM", "lengthM", "harmonic", "probeM"],
  measure: [],
};

/** The run lasts this many periods. */
export const PERIODS = 4;

/** How far along the string a travelling wave is drawn, metres. */
export const WINDOW_M = 10;

export const wavesExperiment = {
  id: "waves",
  /** Bump when the meaning of a parameter changes; it is written into shared URLs. */
  version: 1,
} as const;
