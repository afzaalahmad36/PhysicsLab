// URL query string <-> waves lab state. Input is never trusted; unknown keys are ignored.
import {
  DEFAULT_PARAMS,
  modeSchema,
  PARAM_NAMES,
  parseParams,
  wavesExperiment,
  type Mode,
  type Params,
} from "./definition";

export interface LabState {
  params: Params;
  mode: Mode;
  /** Standing mode: draw the two travelling waves that make it. A display choice. */
  components: boolean;
}

export const DEFAULT_STATE: LabState = { params: DEFAULT_PARAMS, mode: "travelling", components: false };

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
    components: query.get("components") === "1",
    versionMismatch: version !== null && version !== String(wavesExperiment.version),
  };
}

/** Always writes every parameter, so a link keeps its meaning if defaults change. */
export function serializeUrlState({ params, mode, components }: LabState): string {
  const query = new URLSearchParams();
  query.set("v", String(wavesExperiment.version));
  for (const name of PARAM_NAMES) query.set(name, String(params[name]));
  query.set("mode", mode);
  if (components) query.set("components", "1");
  return `?${query.toString()}`;
}
