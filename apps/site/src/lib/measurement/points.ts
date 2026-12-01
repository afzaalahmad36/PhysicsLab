// Which columns each projectile task plots.
import type { Task, Trial } from "./readings";

export { withUncertainty } from "./format";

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
