// What the ripple tank task plots and what the slope gives.
import type { Estimate, LineFit } from "./fit";
import type { Reading } from "./ripple-readings";

/** Distances from the two sources to the point read, and their difference r₁ − r₂. */
export function pathsFor({ xM, separationM, distanceM }: Reading) {
  const distance1M = Math.hypot(xM + separationM / 2, distanceM);
  const distance2M = Math.hypot(xM - separationM / 2, distanceM);
  return { distance1M, distance2M, pathDifferenceM: distance1M - distance2M };
}

/** Δ against m, from the measured positions: no small-angle approximation. */
export function pointsFor(trials: readonly Reading[]) {
  return {
    x: trials.map((trial) => trial.order),
    y: trials.map((trial) => pathsFor(trial).pathDifferenceM),
  };
}

/** Δ = mλ, so λ is the slope. null when the slope is not positive. */
export const wavelengthFromFit = (fit: LineFit): Estimate | null =>
  fit.slope > 0 ? { value: fit.slope, uncertainty: fit.slopeSe } : null;
