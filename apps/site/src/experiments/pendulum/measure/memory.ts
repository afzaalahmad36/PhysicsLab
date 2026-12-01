// The measuring session. It survives switching modes, but only in memory: nothing is stored.
import {
  AMPLITUDE_SCALE,
  EMPTY_SESSION,
  type MeasureSetup,
  type Session,
  type Trial,
} from "../../../lib/measurement/pendulum-readings";
import { parseMeasureUrl } from "../../../lib/measurement/pendulum-url";

export interface MeasureState {
  /** Its amplitude is that of the current set. */
  setup: MeasureSetup;
  session: Session;
  /** The set kept for comparison by "Repeat at another amplitude". */
  previous: { trials: Trial[]; amplitudeDeg: number } | null;
  /** The student asked for a fit of the current set. */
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
  previous: null,
  fitShown: false,
  hasFitted: false,
  revealed: false,
});

/**
 * Keeps the current set for comparison and starts an empty one at another amplitude. Reading numbers
 * and attempts carry on, so no reading is repeated.
 */
export function repeatAtAnotherAmplitude(state: MeasureState): MeasureState {
  const { setup, session } = state;
  const small = setup.amplitudeDeg < (AMPLITUDE_SCALE.min + AMPLITUDE_SCALE.max) / 2;
  return {
    ...state,
    setup: { ...setup, amplitudeDeg: small ? AMPLITUDE_SCALE.max : AMPLITUDE_SCALE.min },
    session: { ...session, trials: [] },
    previous: { trials: session.trials, amplitudeDeg: setup.amplitudeDeg },
    fitShown: false,
  };
}

const sameReadings = (a: MeasureSetup, b: MeasureSetup) =>
  a.seed === b.seed && a.noise === b.noise && a.mysteryG === b.mysteryG;

/** A link with a seed wins; otherwise carry on where the student left off. */
export function initialState(search: string): MeasureState {
  const url = parseMeasureUrl(search);
  if (url.seed === undefined) {
    return remembered ?? freshState({ ...url, seed: newSeed() });
  }
  const setup = { ...url, seed: url.seed };
  return remembered && sameReadings(remembered.setup, setup) ? remembered : freshState(setup);
}
