// What the circuit task plots and what the slope gives.
import { fromInverseSlope, type Estimate, type LineFit } from "./fit";
import type { Reading } from "./circuit-readings";

/**
 * I against V, from the readings. The voltmeter is the horizontal axis because its error is small next to the
 * ammeter's; an error in x pulls a fitted slope towards zero, and one in y does not.
 */
export function pointsFor(trials: readonly Reading[]) {
  return { x: trials.map((trial) => trial.voltageV), y: trials.map((trial) => trial.currentA) };
}

/** I = V / R, so R = 1 / slope. null when the slope is not positive. */
export const resistanceFromFit = (fit: LineFit): Estimate | null => fromInverseSlope(1, fit);
