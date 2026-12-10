// URL query string <-> spring-mass lab state. Input is never trusted; unknown keys are ignored.
import {
  DEFAULT_PARAMS,
  modeSchema,
  PARAM_NAMES,
  parseParams,
  solverSchema,
  springMassExperiment,
  type Mode,
  type Params,
  type Solver,
} from "./definition";

export interface LabState {
  params: Params;
  mode: Mode;
  solver: Solver;
  /** Draw the velocity arrow. A display choice, not part of the experiment. */
  velocity: boolean;
  /** Developer flag: show how long each run took to compute. */
  debug: boolean;
}

export const DEFAULT_STATE: LabState = {
  params: DEFAULT_PARAMS,
  mode: "guided",
  solver: "rk4",
  velocity: false,
  debug: false,
};

export interface ParsedUrl extends LabState {
  /** The link was made for a different version of the experiment. */
  versionMismatch: boolean;
}

export function parseUrlState(search: string): ParsedUrl {
  const query = new URLSearchParams(search);
  const version = query.get("v");
  return {
    params: parseParams(
      Object.fromEntries(PARAM_NAMES.map((name) => [name, query.get(name) ?? undefined])),
    ),
    mode: modeSchema.parse(query.get("mode")),
    solver: solverSchema.parse(query.get("solver")),
    velocity: query.get("velocity") === "1",
    debug: query.get("debug") === "1",
    versionMismatch: version !== null && version !== String(springMassExperiment.version),
  };
}

/** Always writes every parameter, so a link keeps its meaning if defaults change. */
export function serializeUrlState({ params, mode, solver, velocity, debug }: LabState): string {
  const query = new URLSearchParams();
  query.set("v", String(springMassExperiment.version));
  for (const name of PARAM_NAMES) query.set(name, String(params[name]));
  query.set("solver", solver);
  query.set("mode", mode);
  if (velocity) query.set("velocity", "1");
  if (debug) query.set("debug", "1");
  return `?${query.toString()}`;
}
