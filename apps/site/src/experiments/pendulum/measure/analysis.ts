// Fitting a set of readings, and comparing the result with the truth. Pure functions.
import { pendulumExactPeriodS, pendulumSmallAnglePeriodS } from "@physicslab/physics-engine";
import { fitLine, type Estimate } from "../../../lib/measurement/fit";
import { gravityFromFit, pointsFor } from "../../../lib/measurement/pendulum-points";
import type { Trial } from "../../../lib/measurement/pendulum-readings";

export function fitSet(trials: readonly Trial[]) {
  const { x, y } = pointsFor(trials);
  const fit = fitLine(x, y);
  return { x, y, fit, estimate: fit.ok ? gravityFromFit(fit) : null };
}

/**
 * What an amplitude does to the small-angle method: how much longer the period is, and how much too
 * low the g worked out from it is. Both as fractions, from the engine; neither depends on L or g.
 */
export function amplitudeEffect(amplitudeDeg: number) {
  const ratio =
    pendulumExactPeriodS(1, 1, (amplitudeDeg * Math.PI) / 180) / pendulumSmallAnglePeriodS(1, 1);
  return { longer: ratio - 1, gLow: 1 - 1 / ratio ** 2 };
}

/** A fraction as a percentage: one decimal, or two below 1% so that a small effect is not "0.0". */
export const percentText = (fraction: number): string => {
  const percent = Math.abs(100 * fraction);
  return percent.toFixed(percent < 1 ? 2 : 1);
};

export function compareWithTruth(estimate: Estimate, trueG: number, amplitudeDeg: number) {
  const difference = estimate.value / trueG - 1;
  const outside = Math.abs(estimate.value - trueG) > estimate.uncertainty;
  return {
    difference,
    outside,
    // Blame the model only when its error is larger than the stated uncertainty. A miss by chance
    // at a small amplitude is not the model's fault.
    modelWrong:
      outside && amplitudeEffect(amplitudeDeg).gLow > estimate.uncertainty / estimate.value,
  };
}
