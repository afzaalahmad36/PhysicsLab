// The single source for ripple tank defaults, limits and validation (docs/validation/ripple.md).
import * as z from "zod/mini";
import { clampedParam } from "../../lib/params";

/** Limits and defaults, in the units the user sees. Frequencies are slow, so that Play is watchable. */
export const PARAM_SPECS = {
  separationCm: { min: 2, max: 20, defaultValue: 10 },
  wavelengthCm: { min: 1, max: 5, defaultValue: 2 },
  frequencyHz: { min: 0.5, max: 5, defaultValue: 1 },
  /** How far source 2 leads source 1. */
  phaseDeg: { min: 0, max: 360, defaultValue: 0 },
  probeXCm: { min: -40, max: 40, defaultValue: 5 },
  probeYCm: { min: -4, max: 26, defaultValue: 15 },
} as const;

export type ParamName = keyof typeof PARAM_SPECS;
export const PARAM_NAMES = Object.keys(PARAM_SPECS) as ParamName[];

export const SLIDER_STEPS: Record<ParamName, number> = {
  separationCm: 0.5,
  wavelengthCm: 0.25,
  frequencyHz: 0.1,
  phaseDeg: 15,
  probeXCm: 0.5,
  probeYCm: 0.5,
};

export type Params = Record<ParamName, number>;

export function parseParams(input: Partial<Record<ParamName, unknown>>): Params {
  return Object.fromEntries(
    PARAM_NAMES.map((name) => [name, clampedParam(PARAM_SPECS[name]).parse(input[name])]),
  ) as Params;
}

export const DEFAULT_PARAMS: Params = parseParams({});

/** The moving water, the time-averaged pattern with its nodal lines, or the wavelength task. */
export const MODES = ["ripples", "pattern", "measure"] as const;
export type Mode = (typeof MODES)[number];
export const modeSchema = z.catch(z.enum(MODES), "ripples");

/** The tank: the probe's limits are the same rectangle. */
export const TANK = {
  xMinCm: PARAM_SPECS.probeXCm.min,
  xMaxCm: PARAM_SPECS.probeXCm.max,
  yMinCm: PARAM_SPECS.probeYCm.min,
  yMaxCm: PARAM_SPECS.probeYCm.max,
} as const;

/**
 * The middle of the tank that always fits the scene. A wider scene shows more of the tank at its sides,
 * a narrower one only this.
 */
export const VIEW = { widthCm: 40, heightCm: TANK.yMaxCm - TANK.yMinCm } as const;

/** The height of one source's wave in its core. Not a control. */
export const AMPLITUDE_M = 0.002;

/** The run lasts this many periods. */
export const PERIODS = 4;

export const rippleExperiment = {
  id: "ripple",
  /** Bump when the meaning of a parameter changes; it is written into shared URLs. */
  version: 1,
} as const;
