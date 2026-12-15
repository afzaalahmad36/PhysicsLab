// What the waves task plots and what the slope gives.
import { fromInverseSlope, type LineFit } from "./fit";
import type { Reading } from "./waves-readings";

/** f² against T: the noisy quantity (the frequency) is on the y axis, as least squares assumes. */
export function pointsFor(trials: readonly Reading[]) {
  return {
    x: trials.map((trial) => trial.tensionN),
    y: trials.map((trial) => trial.frequencyHz ** 2),
  };
}

/** f² = (n² / 4L²μ) T, so μ = n² / (4 L² slope). */
export const densityFromFit = (fit: LineFit, lengthM: number, harmonic: number) =>
  fromInverseSlope(harmonic ** 2 / (4 * lengthM ** 2), fit);
