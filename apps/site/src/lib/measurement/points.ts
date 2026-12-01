// Which columns each task plots, and how an estimate is written.
import type { Task, Trial } from "./readings";

/**
 * Task g fits t² against h; task speed fits t against R. In both, the noisy quantity (the time) is on
 * the y axis, as least squares assumes.
 */
export function pointsFor(task: Task, trials: readonly Trial[]) {
  return {
    x: trials.map((trial) => (task === "g" ? trial.heightM : trial.rangeM)),
    y: trials.map((trial) => (task === "g" ? trial.timeS ** 2 : trial.timeS)),
  };
}

/**
 * Rounds the uncertainty to `figures` significant figures and the value to the same decimal place,
 * e.g. 9.799 ± 0.302 with one figure gives "9.8" and "0.3".
 */
export function withUncertainty(value: number, uncertainty: number, figures: 1 | 2) {
  // No scatter at all: nothing to round against.
  if (!(uncertainty > 0)) return { value: String(Number(value.toPrecision(4))), uncertainty: "0" };
  const place = Math.floor(Math.log10(uncertainty)) - (figures - 1);
  const write = (x: number) =>
    place < 0 ? x.toFixed(-place) : String(Math.round(x / 10 ** place) * 10 ** place);
  return { value: write(value), uncertainty: write(uncertainty) };
}
