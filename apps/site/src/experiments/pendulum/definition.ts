// The single source for pendulum defaults, limits and validation.
import * as z from "zod/mini";
import { clampedParam } from "../../lib/params";

/** Limits and defaults, in the units the user sees (degrees; the time step in milliseconds). */
export const PARAM_SPECS = {
  lengthM: { min: 0.1, max: 3, defaultValue: 1 },
  amplitudeDeg: { min: 1, max: 90, defaultValue: 30 },
  gravityMps2: { min: 1, max: 25, defaultValue: 9.81 },
  dampingPerS: { min: 0, max: 1, defaultValue: 0 },
  /** Run length, in whole exact periods. */
  periods: { min: 1, max: 20, defaultValue: 5 },
  dtMs: { min: 1, max: 50, defaultValue: 1 },
} as const;

export type ParamName = keyof typeof PARAM_SPECS;
export const PARAM_NAMES = Object.keys(PARAM_SPECS) as ParamName[];

/** Step of each slider. Typed values and links are not limited to these. */
export const SLIDER_STEPS: Record<ParamName, number> = {
  lengthM: 0.05,
  amplitudeDeg: 1,
  gravityMps2: 0.01,
  dampingPerS: 0.01,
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

/** Solver of the pendulum that is compared with the small-angle one. */
export const SOLVERS = ["rk4", "semiImplicitEuler", "euler", "analytical"] as const;
export type Solver = (typeof SOLVERS)[number];
export const solverSchema = z.catch(z.enum(SOLVERS), "rk4");

export const pendulumExperiment = {
  id: "pendulum",
  /** Bump when the meaning of a parameter changes; it is written into shared URLs. */
  version: 1,
} as const;
