// What the pendulum task plots and what the slope gives.
import { fromInverseSlope, type LineFit } from "./fit";
import { periodOf, type Reading } from "./pendulum-readings";

/** T² against L: the noisy quantity (the time) is on the y axis, as least squares assumes. */
export function pointsFor(trials: readonly Reading[]) {
  return {
    x: trials.map((trial) => trial.lengthM),
    y: trials.map((trial) => periodOf(trial) ** 2),
  };
}

/** Small-angle formula: T² = (4π²/g) L, so g = 4π² / slope. */
export const gravityFromFit = (fit: LineFit) => fromInverseSlope(4 * Math.PI ** 2, fit);
