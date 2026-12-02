// URL query string <-> pendulum lab state. Input is never trusted; unknown keys are ignored.
import {
  DEFAULT_PARAMS,
  modeSchema,
  PARAM_NAMES,
  parseParams,
  pendulumExperiment,
  solverSchema,
  type Mode,
  type Params,
  type Solver,
} from "./definition";
import { parseView, writeView, type View } from "../../lib/lab/view";

export interface LabState {
  params: Params;
  mode: Mode;
  solver: Solver;
  /** The projector view; not part of the experiment, so not part of its version. */
  view?: View | undefined;
  /** Developer flag: show how long each run took to compute. */
  debug: boolean;
}

export const DEFAULT_STATE: LabState = {
  params: DEFAULT_PARAMS,
  mode: "guided",
  solver: "rk4",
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
    // Present only for the projector, so a standard link parses to what it always did.
    ...(parseView(query) === "projector" ? { view: "projector" as const } : {}),
    debug: query.get("debug") === "1",
    versionMismatch: version !== null && version !== String(pendulumExperiment.version),
  };
}

/** Always writes every parameter, so a link keeps its meaning if defaults change. */
export function serializeUrlState({ params, mode, solver, view, debug }: LabState): string {
  const query = new URLSearchParams();
  query.set("v", String(pendulumExperiment.version));
  for (const name of PARAM_NAMES) query.set(name, String(params[name]));
  query.set("solver", solver);
  query.set("mode", mode);
  writeView(query, view ?? "standard");
  if (debug) query.set("debug", "1");
  return `?${query.toString()}`;
}
