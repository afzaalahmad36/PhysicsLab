// URL query string <-> ripple tank state. Input is never trusted; unknown keys are ignored.
import {
  DEFAULT_PARAMS,
  modeSchema,
  PARAM_NAMES,
  parseParams,
  rippleExperiment,
  type Mode,
  type Params,
} from "./definition";

export interface LabState {
  params: Params;
  mode: Mode;
}

export const DEFAULT_STATE: LabState = { params: DEFAULT_PARAMS, mode: "ripples" };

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
    versionMismatch: version !== null && version !== String(rippleExperiment.version),
  };
}

/** Always writes every parameter, so a link keeps its meaning if defaults change. */
export function serializeUrlState({ params, mode }: LabState): string {
  const query = new URLSearchParams();
  query.set("v", String(rippleExperiment.version));
  for (const name of PARAM_NAMES) query.set(name, String(params[name]));
  query.set("mode", mode);
  return `?${query.toString()}`;
}
