// Fitting a set of readings, and what the intercept says. Pure functions.
// Formulas: docs/validation/measurement.md.
import { fitLine, type LineFit } from "../../../lib/measurement/fit";
import { pointsFor, stiffnessFromFit } from "../../../lib/measurement/spring-mass-points";
import type { Trial } from "../../../lib/measurement/spring-mass-readings";

const mean = (values: readonly number[]) => values.reduce((a, b) => a + b, 0) / values.length;

export function fitSet(trials: readonly Trial[]) {
  const { x, y } = pointsFor(trials);
  const fit = fitLine(x, y);
  return { x, y, fit, estimate: fit.ok ? stiffnessFromFit(fit) : null };
}

/**
 * What the intercept says about the spring: m_s = 3 k c / (4π²) with the fitted k, which is 3c/s.
 * The uncertainty allows for the correlation of slope and intercept, cov = −x̄ Δs².
 */
export function impliedSpringMass(fit: LineFit, x: readonly number[]) {
  const ratio = fit.intercept / fit.slope;
  const massKg = 3 * ratio;
  const uncertaintyKg =
    (3 / fit.slope) *
    Math.sqrt(fit.interceptSe ** 2 + ratio * (ratio + 2 * mean(x)) * fit.slopeSe ** 2);
  // A negative mass is always smaller than its uncertainty, so it is never printed.
  return { massKg, uncertaintyKg, determined: uncertaintyKg <= massKg };
}
