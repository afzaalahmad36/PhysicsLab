// The measuring session. It survives switching modes, but only in memory: nothing is stored.
import {
  EMPTY_SESSION,
  type MeasureSetup,
  type Session,
} from "../../../lib/measurement/ripple-readings";
import { parseMeasureUrl } from "../../../lib/measurement/ripple-url";

export interface MeasureState {
  setup: MeasureSetup;
  session: Session;
  /** The student asked for a fit. */
  fitShown: boolean;
  /** A fit has succeeded at least once, which allows revealing. */
  hasFitted: boolean;
  revealed: boolean;
}

let remembered: MeasureState | undefined;

export const remember = (state: MeasureState) => {
  remembered = state;
};

/** A fresh seed, so that students get different readings. It is then written into the URL. */
export function newSeed(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0] ?? 1;
}

export const freshState = (setup: MeasureSetup): MeasureState => ({
  setup,
  session: EMPTY_SESSION,
  fitShown: false,
  hasFitted: false,
  revealed: false,
});

const sameReadings = (a: MeasureSetup, b: MeasureSetup) =>
  a.seed === b.seed && a.noise === b.noise && a.separationM === b.separationM && a.distanceM === b.distanceM;

/** A link with a seed wins; otherwise carry on where the student left off. */
export function initialState(search: string): MeasureState {
  const url = parseMeasureUrl(search);
  if (url.seed === undefined) {
    return remembered ?? freshState({ ...url, seed: newSeed() });
  }
  const setup = { ...url, seed: url.seed };
  return remembered && sameReadings(remembered.setup, setup) ? remembered : freshState(setup);
}
