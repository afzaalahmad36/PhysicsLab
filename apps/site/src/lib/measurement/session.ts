// What every measurement task shares: the table of trials, hidden values drawn from the seed and
// the reading of a typed value. Pure functions.
import { roundTo } from "./instruments";
import { mixSeed, mulberry32 } from "./prng";

export type Numbered<Reading> = Reading & { number: number };

export interface Session<Reading> {
  trials: Numbered<Reading>[];
  /** Readings taken for each key (a setup of the apparatus) so far, including deleted ones. */
  attempts: Record<string, number>;
  nextNumber: number;
}

export const emptySession = <Reading>(): Session<Reading> => ({
  trials: [],
  attempts: {},
  nextNumber: 1,
});

/** `read` gets the number of the attempt for this key, from 0. */
export function addReading<Reading>(
  session: Session<Reading>,
  key: string,
  read: (attempt: number) => Reading,
): Session<Reading> {
  const attempt = session.attempts[key] ?? 0;
  return {
    trials: [...session.trials, { number: session.nextNumber, ...read(attempt) }],
    attempts: { ...session.attempts, [key]: attempt + 1 },
    nextNumber: session.nextNumber + 1,
  };
}

/** Deleting does not allow a re-roll: the next reading for that key is still a new one. */
export function deleteTrial<Reading>(session: Session<Reading>, number: number): Session<Reading> {
  return { ...session, trials: session.trials.filter((trial) => trial.number !== number) };
}

export interface Scale {
  min: number;
  max: number;
  /** The instrument's smallest division. */
  resolution: number;
}

/** A value on the scale from what was typed, or undefined if it is unusable or outside it. */
export function parseOnScale(input: string | number, { min, max, resolution }: Scale) {
  const value = typeof input === "string" && input.trim() === "" ? Number.NaN : Number(input);
  if (!Number.isFinite(value)) return undefined;
  const rounded = roundTo(value, resolution);
  return rounded >= min && rounded <= max ? rounded : undefined;
}

/** A value chosen uniformly from a stepped range by one stream of the seed. */
export function drawFrom(
  seed: number,
  stream: number,
  range: { min: number; max: number; step: number },
): number {
  const count = Math.round((range.max - range.min) / range.step) + 1;
  const index = Math.floor(mulberry32(mixSeed(seed, stream))() * count);
  return roundTo(range.min + index * range.step, range.step);
}
