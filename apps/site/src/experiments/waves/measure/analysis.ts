// Fitting a set of readings, and what the intercept says. Pure functions.
// Formulas: docs/validation/measurement.md.
import { fitLine, type LineFit } from "../../../lib/measurement/fit";
import { densityFromFit, pointsFor } from "../../../lib/measurement/waves-points";
import type { MeasureSetup, Trial } from "../../../lib/measurement/waves-readings";

export function fitSet(trials: readonly Trial[], { lengthM, harmonic }: MeasureSetup) {
  const { x, y } = pointsFor(trials);
  const fit = fitLine(x, y);
  return { x, y, fit, estimate: fit.ok ? densityFromFit(fit, lengthM, harmonic) : null };
}

/**
 * An ideal string gives a line through the origin. The intercept is "consistent with zero" when it is
 * within two standard errors of it. Noise adds σ² to it, so a small positive value is expected.
 */
export const interceptConsistentWithZero = (fit: LineFit): boolean =>
  Math.abs(fit.intercept) <= 2 * fit.interceptSe;
