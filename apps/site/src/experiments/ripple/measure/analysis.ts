// Fitting a set of readings, and what the intercept says. Pure functions. Δ is fitted in centimetres, the
// unit the page shows. Formulas: docs/validation/measurement.md.
import { fitLine, type LineFit } from "../../../lib/measurement/fit";
import { pointsFor, wavelengthFromFit } from "../../../lib/measurement/ripple-points";
import type { Trial } from "../../../lib/measurement/ripple-readings";

export function fitSet(trials: readonly Trial[]) {
  const points = pointsFor(trials);
  const x = points.x;
  const y = points.y.map((deltaM) => 100 * deltaM);
  const fit = fitLine(x, y);
  return { x, y, fit, estimateCm: fit.ok ? wavelengthFromFit(fit) : null };
}

/**
 * Sources in step give a line through the origin. The intercept is "consistent with zero" when it is within
 * two standard errors of it; the margin covers readings so exact that both are only rounding residue.
 */
export const interceptConsistentWithZero = (fit: LineFit): boolean =>
  Math.abs(fit.intercept) <= 2 * fit.interceptSe + 1e-9;
