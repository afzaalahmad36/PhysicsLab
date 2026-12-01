// Which earlier setup to draw as the ghost trace: the last one the user actually watched.
import { PARAM_NAMES, type Params } from "./definition";

export interface ShownHistory {
  current: Params | null;
  previous: Params | null;
}

export const EMPTY_HISTORY: ShownHistory = { current: null, previous: null };

export function sameParams(a: Params, b: Params): boolean {
  return PARAM_NAMES.every((name) => a[name] === b[name]);
}

/** Records that the user has watched `params`. Watching the same setup again changes nothing. */
export function markShown(history: ShownHistory, params: Params): ShownHistory {
  if (history.current && sameParams(history.current, params)) return history;
  return { current: params, previous: history.current };
}

/** The last watched setup that differs from the one on screen. */
export function ghostParams(history: ShownHistory, onScreen: Params): Params | null {
  if (history.current && !sameParams(history.current, onScreen)) return history.current;
  return history.previous;
}
