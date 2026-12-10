// Fitting a set of readings, and what the intercept says. Pure functions.
// Formulas: docs/validation/measurement.md.
import { fitLine, type Estimate, type LineFit } from "../../../lib/measurement/fit";
import { pointsFor, stiffnessFromFit } from "../../../lib/measurement/spring-mass-points";
import type { Trial } from "../../../lib/measurement/spring-mass-readings";

export function fitSet(trials: readonly Trial[]) {
  const { x, y } = pointsFor(trials);
  const fit = fitLine(x, y);
  return { x, y, fit, estimate: fit.ok ? stiffnessFromFit(fit) : null };
}

/** What the intercept says about the spring: m_s = 3 k c / (4π²), with the fitted k. */
export function impliedSpringMass(fit: LineFit, stiffness: Estimate) {
  return {
    massKg: (3 * stiffness.value * fit.intercept) / (4 * Math.PI ** 2),
    /** The intercept is not clearly different from zero, so the figure means very little. */
    rough: Math.abs(fit.intercept) <= 2 * fit.interceptSe,
  };
}
