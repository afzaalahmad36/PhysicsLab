// The virtual instruments and the limits of the measurement tasks, in one place.
import { standardNormal } from "./prng";

export interface Instruments {
  stopwatch: { sigmaS: number; resolutionS: number };
  tape: { resolutionM: number };
}

export const INSTRUMENTS: Instruments = {
  stopwatch: { sigmaS: 0.2, resolutionS: 0.01 },
  tape: { resolutionM: 0.01 },
};

/** Heights a student can measure from, metres. */
export const HEIGHT_LIMITS = { min: 5, max: 100, resolution: 0.01 };
export const DEFAULT_G_MPS2 = 9.81;
export const MYSTERY_G = { min: 8, max: 12, step: 0.01 };
/**
 * The launch speed is hidden in both tasks. If it were known, a tape reading would give the true
 * flight time (t = R / u) without any timing.
 */
export const MYSTERY_SPEED = { min: 5, max: 20, step: 0.1 };

/** Rounds to an instrument's resolution. A resolution of 0 means no rounding. */
export function roundTo(value: number, resolution: number): number {
  if (resolution === 0) return value;
  const decimals = Math.max(0, Math.ceil(-Math.log10(resolution) - 1e-9));
  return Number((Math.round(value / resolution) * resolution).toFixed(decimals));
}

export function stopwatchReading(
  trueTimeS: number,
  noise: boolean,
  random: () => number,
  { sigmaS, resolutionS }: Instruments["stopwatch"],
): number {
  const error = noise ? sigmaS * standardNormal(random) : 0;
  return roundTo(trueTimeS + error, resolutionS);
}

export function tapeReading(trueM: number, { resolutionM }: Instruments["tape"]): number {
  return roundTo(trueM, resolutionM);
}
