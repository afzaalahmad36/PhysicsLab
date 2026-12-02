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
import { parseView, writeView, type View } from "../../lib/lab/view";

const VERSION_KEY = "v";
const MODE_KEY = "mode";
const CHALLENGE_KEY = "challenge";
/** Shape of an id only; whether it exists is checked once the challenges are loaded. */
const CHALLENGE_ID = /^[a-z0-9-]{1,32}$/;

export interface LabState {
  params: Params;
  mode: Mode;
  /** The projector view; not part of the experiment, so not part of its version. */
  view?: View | undefined;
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
    // Present only for the projector, so a standard link parses to what it always did.
    ...(parseView(query) === "projector" ? { view: "projector" as const } : {}),
    challenge: CHALLENGE_ID.test(challenge) ? challenge : undefined,
    versionMismatch: version !== null && version !== String(projectileExperiment.version),
  };
}

/** Always writes every parameter, so a link keeps its meaning if defaults change. */
export function serializeUrlState({ params, mode, challenge, view }: LabState): string {
  const query = new URLSearchParams();
  query.set(VERSION_KEY, String(projectileExperiment.version));
  for (const name of PARAM_NAMES) query.set(name, String(params[name]));
  query.set(MODE_KEY, mode);
  if (challenge) query.set(CHALLENGE_KEY, challenge);
  writeView(query, view ?? "standard");
  return `?${query.toString()}`;
}
