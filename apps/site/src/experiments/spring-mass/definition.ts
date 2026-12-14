// The single source for spring-mass defaults, limits and validation.
import * as z from "zod/mini";
import { clampedParam } from "../../lib/params";

/** Limits and defaults, in the units the user sees (the time step in milliseconds). */
export const PARAM_SPECS = {
  massKg: { min: 0.1, max: 5, defaultValue: 0.5 },
  stiffnessNPerM: { min: 1, max: 100, defaultValue: 20 },
  /** Release displacement, from rest. */
  amplitudeM: { min: 0.02, max: 0.5, defaultValue: 0.2 },
  dampingKgPerS: { min: 0, max: 5, defaultValue: 0 },
  /** Run length, in whole undamped periods: damped motion may have no period of its own. */
  periods: { min: 1, max: 20, defaultValue: 5 },
  dtMs: { min: 1, max: 50, defaultValue: 1 },
} as const;

export type ParamName = keyof typeof PARAM_SPECS;
export const PARAM_NAMES = Object.keys(PARAM_SPECS) as ParamName[];

/** Step of each slider. Typed values and links are not limited to these. */
export const SLIDER_STEPS: Record<ParamName, number> = {
  massKg: 0.05,
  stiffnessNPerM: 1,
  amplitudeM: 0.01,
  dampingKgPerS: 0.05,
  periods: 1,
  dtMs: 0.5,
};

export type Params = Record<ParamName, number>;

export function parseParams(input: Partial<Record<ParamName, unknown>>): Params {
  const params = Object.fromEntries(
    PARAM_NAMES.map((name) => [name, clampedParam(PARAM_SPECS[name]).parse(input[name])]),
  ) as Params;
  return { ...params, periods: Math.round(params.periods) };
}

export const DEFAULT_PARAMS: Params = parseParams({});

export const MODES = ["guided", "free", "advanced", "measure"] as const;
export type Mode = (typeof MODES)[number];
export const modeSchema = z.catch(z.enum(MODES), "guided");

export const SOLVERS = ["rk4", "semiImplicitEuler", "euler", "analytical"] as const;
export type Solver = (typeof SOLVERS)[number];
export const solverSchema = z.catch(z.enum(SOLVERS), "rk4");

/** Which parameters each mode lets the student change. */
export const CONTROLS: Record<Mode, readonly ParamName[]> = {
  guided: ["massKg", "amplitudeM"],
  free: ["massKg", "stiffnessNPerM", "amplitudeM", "dampingKgPerS", "periods"],
  advanced: ["massKg", "stiffnessNPerM", "amplitudeM", "dampingKgPerS", "periods", "dtMs"],
  measure: [],
};

export const springMassExperiment = {
  id: "spring-mass",
  /** Bump when the meaning of a parameter changes; it is written into shared URLs. */
  version: 1,
} as const;
