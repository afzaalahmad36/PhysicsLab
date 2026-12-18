// URL query string <-> circuit state. Input is never trusted; unknown keys are ignored.
import {
  circuitExperiment,
  DEFAULT_PARAMS,
  modeSchema,
  PARAM_NAMES,
  parseParams,
  type Mode,
  type Params,
} from "./definition";

export interface LabState {
  params: Params;
  mode: Mode;
}

export const DEFAULT_STATE: LabState = { params: DEFAULT_PARAMS, mode: "series" };

export interface ParsedUrl extends LabState {
  /** The link was made for a different version of the experiment. */
  versionMismatch: boolean;
  /** `?mode=measure`: Measure mode, which has no layout of its own. The layout is kept for the way back. */
  measuring: boolean;
}

export function parseUrlState(search: string): ParsedUrl {
  const query = new URLSearchParams(search);
  const version = query.get("v");
  return {
    params: parseParams(
      Object.fromEntries(PARAM_NAMES.map((name) => [name, query.get(name) ?? undefined])),
    ),
    mode: modeSchema.parse(query.get("mode")),
    measuring: query.get("mode") === "measure",
    versionMismatch: version !== null && version !== String(circuitExperiment.version),
  };
}

/** Always writes every parameter, so a link keeps its meaning if defaults change. */
export function serializeUrlState({ params, mode }: LabState): string {
  const query = new URLSearchParams();
  query.set("v", String(circuitExperiment.version));
  for (const name of PARAM_NAMES) query.set(name, String(params[name]));
  query.set("mode", mode);
  return `?${query.toString()}`;
}
