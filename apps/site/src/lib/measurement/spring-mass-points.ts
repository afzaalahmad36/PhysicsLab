// What the spring-mass task plots and what the slope gives.
import { fromInverseSlope, type LineFit } from "./fit";
import { periodOf, type Reading } from "./spring-mass-readings";

/** T² against m: the noisy quantity (the time) is on the y axis, as least squares assumes. */
export function pointsFor(trials: readonly Reading[]) {
  return {
    x: trials.map((trial) => trial.massKg),
    y: trials.map((trial) => periodOf(trial) ** 2),
  };
}

/** T² = (4π²/k) m + 4π² m_s / (3k), so k = 4π² / slope. */
export const stiffnessFromFit = (fit: LineFit) => fromInverseSlope(4 * Math.PI ** 2, fit);
