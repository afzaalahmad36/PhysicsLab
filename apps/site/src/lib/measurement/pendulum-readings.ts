// The pendulum "find g" task: what is hidden and how one trial is measured. Pure functions.
// Formulas: docs/validation/measurement.md.
import { pendulumExactPeriodS } from "@physicslab/physics-engine";
import {
  INSTRUMENTS,
  MYSTERY_G,
  DEFAULT_G_MPS2,
  stopwatchReading,
  type Instruments,
} from "./instruments";
import { mixSeed, mulberry32 } from "./prng";
import {
  addReading,
  drawFrom,
  emptySession,
  parseOnScale,
  type Numbered,
  type Scale,
  type Session as SharedSession,
} from "./session";

export { deleteTrial } from "./session";

/** Lengths on the ruler, metres. */
export const LENGTH_SCALE: Scale = { min: 0.1, max: 3, resolution: 0.001 };
/** Release angles, degrees. */
export const AMPLITUDE_SCALE: Scale = { min: 5, max: 60, resolution: 1 };
/** How many oscillations are timed together. */
export const OSCILLATION_SCALE: Scale = { min: 1, max: 20, resolution: 1 };
export const DEFAULT_AMPLITUDE_DEG = 5;
export const DEFAULT_OSCILLATIONS = 10;

export interface MeasureSetup {
  /** Unsigned 32-bit integer. */
  seed: number;
  noise: boolean;
  mysteryG: boolean;
  amplitudeDeg: number;
  oscillations: number;
}

// Streams unlike the projectile's, so one seed does not give the same g in both labs.
const STREAM = { g: 101, stopwatch: 103 };

/** The value the student is trying to find. Never shown before "Reveal". */
export function hiddenTruth(setup: MeasureSetup) {
  return {
    gravityMps2: setup.mysteryG ? drawFrom(setup.seed, STREAM.g, MYSTERY_G) : DEFAULT_G_MPS2,
  };
}

export const parseLength = (input: string | number) => parseOnScale(input, LENGTH_SCALE);

/** The true period at the release angle (any amplitude). Hidden like g. */
export function truePeriodS(setup: MeasureSetup, lengthM: number): number {
  const amplitudeRad = (setup.amplitudeDeg * Math.PI) / 180;
  return pendulumExactPeriodS(lengthM, hiddenTruth(setup).gravityMps2, amplitudeRad);
}

export interface Reading {
  lengthM: number;
  amplitudeDeg: number;
  oscillations: number;
  /** The stopwatch reading for all the oscillations together. */
  totalTimeS: number;
}

/** The `attempt`-th reading (from 0) of one arrangement. Same arguments, same reading. */
export function takeReading(
  setup: MeasureSetup,
  lengthM: number,
  attempt: number,
  instruments: Instruments = INSTRUMENTS,
): Reading {
  const { seed, noise, amplitudeDeg, oscillations } = setup;
  const key = Math.round(lengthM / LENGTH_SCALE.resolution);
  const random = mulberry32(
    mixSeed(seed, STREAM.stopwatch, key, amplitudeDeg, oscillations, attempt),
  );
  return {
    lengthM,
    amplitudeDeg,
    oscillations,
    // The reaction error applies once, to the whole timing.
    totalTimeS: stopwatchReading(
      oscillations * truePeriodS(setup, lengthM),
      noise,
      random,
      instruments.stopwatch,
    ),
  };
}

export const periodOf = (reading: Reading): number => reading.totalTimeS / reading.oscillations;

export type Trial = Numbered<Reading>;
export type Session = SharedSession<Reading>;
export const EMPTY_SESSION: Session = emptySession();

export function addTrial(session: Session, setup: MeasureSetup, lengthM: number): Session {
  const key = `${lengthM}|${setup.amplitudeDeg}|${setup.oscillations}`;
  return addReading(session, key, (attempt) => takeReading(setup, lengthM, attempt));
}
