// URL query string <-> lab state. Input is never trusted; unknown keys are ignored.
import {
  DEFAULT_PARAMS,
  modeSchema,
  PARAM_NAMES,
  parseParams,
  projectileExperiment,
  type Mode,
  type Params,
} from "./definition";

const VERSION_KEY = "v";
const MODE_KEY = "mode";
const CHALLENGE_KEY = "challenge";
/** Shape of an id only; whether it exists is checked once the challenges are loaded. */
const CHALLENGE_ID = /^[a-z0-9-]{1,32}$/;

export interface LabState {
  params: Params;
  mode: Mode;
  /** An open challenge. */
  challenge?: string | undefined;
}

export const DEFAULT_STATE: LabState = { params: DEFAULT_PARAMS, mode: "guided" };

export interface ParsedUrl extends LabState {
  /** The link was made for a different version of the experiment. */
  versionMismatch: boolean;
}

export function parseUrlState(search: string): ParsedUrl {
  const query = new URLSearchParams(search);
  const version = query.get(VERSION_KEY);
  const challenge = query.get(CHALLENGE_KEY) ?? "";
  return {
    params: parseParams(
      Object.fromEntries(PARAM_NAMES.map((name) => [name, query.get(name) ?? undefined])),
    ),
    mode: modeSchema.parse(query.get(MODE_KEY)),
    challenge: CHALLENGE_ID.test(challenge) ? challenge : undefined,
    versionMismatch: version !== null && version !== String(projectileExperiment.version),
  };
}

/** Always writes every parameter, so a link keeps its meaning if defaults change. */
export function serializeUrlState({ params, mode, challenge }: LabState): string {
  const query = new URLSearchParams();
  query.set(VERSION_KEY, String(projectileExperiment.version));
  for (const name of PARAM_NAMES) query.set(name, String(params[name]));
  query.set(MODE_KEY, mode);
  if (challenge) query.set(CHALLENGE_KEY, challenge);
  return `?${query.toString()}`;
}
