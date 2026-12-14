// The spring-mass "find k" task: what is hidden and how one trial is measured. Pure functions.
// Formulas: docs/validation/measurement.md.
import { springMassPeriodS } from "@physicslab/physics-engine";
import { INSTRUMENTS, stopwatchReading, type Instruments } from "./instruments";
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

/** Masses on the balance, kilograms. */
export const MASS_SCALE: Scale = { min: 0.1, max: 5, resolution: 0.001 };
/** Release displacements, metres. */
export const AMPLITUDE_SCALE: Scale = { min: 0.02, max: 0.5, resolution: 0.01 };
/** How many oscillations are timed together. */
export const OSCILLATION_SCALE: Scale = { min: 1, max: 20, resolution: 1 };
export const DEFAULT_AMPLITUDE_M = 0.1;
export const DEFAULT_OSCILLATIONS = 10;
export const MYSTERY_K = { min: 10, max: 40, step: 0.1 };
/** The spring's own mass, when it has one. Hidden like k. */
export const SPRING_MASS_KG = 0.05;

export interface MeasureSetup {
  /** Unsigned 32-bit integer. */
  seed: number;
  noise: boolean;
  /** The spring has a mass of its own. */
  springMass: boolean;
  amplitudeM: number;
  oscillations: number;
}

// Streams of its own, unlike the other labs'.
const STREAM = { k: 201, stopwatch: 203 };

/** What the student is trying to find, and what shifts the line. Never shown before "Reveal". */
export function hiddenTruth(setup: Pick<MeasureSetup, "seed" | "springMass">) {
  return {
    stiffnessNPerM: drawFrom(setup.seed, STREAM.k, MYSTERY_K),
    springMassKg: setup.springMass ? SPRING_MASS_KG : 0,
  };
}

export const parseMass = (input: string | number) => parseOnScale(input, MASS_SCALE);

/** 2π √((m + m_s/3) / k), an approximation for a spring with mass. Hidden like k. */
export function truePeriodS(setup: MeasureSetup, massKg: number): number {
  const { stiffnessNPerM, springMassKg } = hiddenTruth(setup);
  return springMassPeriodS(massKg + springMassKg / 3, stiffnessNPerM);
}

export interface Reading {
  massKg: number;
  amplitudeM: number;
  oscillations: number;
  /** The stopwatch reading for all the oscillations together. */
  totalTimeS: number;
}

/** The `attempt`-th reading (from 0) of one arrangement. Same arguments, same reading. */
export function takeReading(
  setup: MeasureSetup,
  massKg: number,
  attempt: number,
  instruments: Instruments = INSTRUMENTS,
): Reading {
  const { seed, noise, amplitudeM, oscillations } = setup;
  const key = Math.round(massKg / MASS_SCALE.resolution);
  const amplitudeKey = Math.round(amplitudeM / AMPLITUDE_SCALE.resolution);
  const random = mulberry32(
    mixSeed(seed, STREAM.stopwatch, key, amplitudeKey, oscillations, attempt),
  );
  return {
    massKg,
    amplitudeM,
    oscillations,
    // The reaction error applies once, to the whole timing.
    totalTimeS: stopwatchReading(
      oscillations * truePeriodS(setup, massKg),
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

export function addTrial(session: Session, setup: MeasureSetup, massKg: number): Session {
  const key = `${massKg}|${setup.amplitudeM}|${setup.oscillations}`;
  return addReading(session, key, (attempt) => takeReading(setup, massKg, attempt));
}
