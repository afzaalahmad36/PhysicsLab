// Fitting a set of readings, and what the intercept says. Pure functions. I is fitted in milliamperes, the unit
// the page shows, so the slope is 1/R in mA per V. Formulas: docs/validation/measurement.md.
import { fitLine, fromInverseSlope, type LineFit } from "../../../lib/measurement/fit";
import { pointsFor } from "../../../lib/measurement/circuit-points";
import type { Trial } from "../../../lib/measurement/circuit-readings";

export function fitSet(trials: readonly Trial[]) {
  const points = pointsFor(trials);
  const x = points.x;
  const y = points.y.map((currentA) => 1000 * currentA);
  const fit = fitLine(x, y);
  // R = 1 / slope, with the slope in A per V, which is 1000 / slope in mA per V.
  return { x, y, fit, estimateOhm: fit.ok ? fromInverseSlope(1000, fit) : null };
}

/**
 * An ohmic resistor gives a line through the origin. The intercept is "consistent with zero" when it is within
 * two standard errors of it; the margin covers readings so exact that both are only rounding residue.
 */
export const interceptConsistentWithZero = (fit: LineFit): boolean =>
  Math.abs(fit.intercept) <= 2 * fit.interceptSe + 1e-9;
