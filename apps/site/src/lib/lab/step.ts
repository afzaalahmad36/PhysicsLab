// The time step of a lab that simulates a whole run of a chosen length.

/** A long run takes longer steps rather than more of them, so that sliders stay responsive. */
export const MAX_STEPS = 20_000;

/** The step used: the chosen one, or run length / 20,000 if that is longer. */
export function stepS(durationS: number, chosenS: number): number {
  return Math.max(chosenS, durationS / MAX_STEPS);
}

/** The step in milliseconds, to four figures. */
export const formatStepMs = (stepS: number): string => String(Number((stepS * 1000).toPrecision(4)));
