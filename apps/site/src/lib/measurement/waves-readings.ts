// The waves "find the mass per metre" task: what is hidden and how one trial is measured. Pure functions.
// Formulas: docs/validation/measurement.md.
import { fixedStringQuantities } from "@physicslab/physics-engine";
import { roundTo } from "./instruments";
import { mixSeed, mulberry32, standardNormal } from "./prng";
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

/** Tensions on the force sensor, newtons. */
export const TENSION_SCALE: Scale = { min: 2, max: 50, resolution: 0.1 };
/** Lengths on the tape, metres. */
export const LENGTH_SCALE: Scale = { min: 0.5, max: 2, resolution: 0.01 };
/** Which resonance is found: 1 is the fundamental. */
export const HARMONIC_SCALE: Scale = { min: 1, max: 4, resolution: 1 };
export const DEFAULT_LENGTH_M = 1;
export const DEFAULT_HARMONIC = 1;
/** Mass per metre of the string, kg/m. Hidden until the reveal. */
export const MYSTERY_DENSITY = { min: 0.01, max: 0.05, step: 0.0005 };

/** The frequency generator: how well a student places the peak of the resonance. */
export const GENERATOR = { sigmaHz: 0.1, resolutionHz: 0.01 };
export type Generator = typeof GENERATOR;

export interface MeasureSetup {
  /** Unsigned 32-bit integer. */
  seed: number;
  noise: boolean;
  lengthM: number;
  harmonic: number;
}

// Streams of its own, unlike the other labs'.
const STREAM = { density: 301, generator: 303 };

/** What the student is trying to find. Never shown before "Reveal". */
export function hiddenTruth(setup: Pick<MeasureSetup, "seed">) {
  return { linearDensityKgPerM: drawFrom(setup.seed, STREAM.density, MYSTERY_DENSITY) };
}

export const parseTension = (input: string | number) => parseOnScale(input, TENSION_SCALE);

/** f_n = (n / 2L) √(T/μ). Hidden like μ. */
export function trueFrequencyHz(setup: MeasureSetup, tensionN: number): number {
  return fixedStringQuantities({
    tensionN,
    linearDensityKgPerM: hiddenTruth(setup).linearDensityKgPerM,
    lengthM: setup.lengthM,
    harmonic: setup.harmonic,
    amplitudeM: 0,
  }).frequencyHz;
}

export interface Reading {
  tensionN: number;
  lengthM: number;
  harmonic: number;
  /** The frequency at which the string resonates, as read from the generator. */
  frequencyHz: number;
}

/** The `attempt`-th reading (from 0) of one arrangement. Same arguments, same reading. */
export function takeReading(
  setup: MeasureSetup,
  tensionN: number,
  attempt: number,
  generator: Generator = GENERATOR,
): Reading {
  const { seed, noise, lengthM, harmonic } = setup;
  const random = mulberry32(
    mixSeed(
      seed,
      STREAM.generator,
      Math.round(tensionN / TENSION_SCALE.resolution),
      Math.round(lengthM / LENGTH_SCALE.resolution),
      harmonic,
      attempt,
    ),
  );
  const error = noise ? generator.sigmaHz * standardNormal(random) : 0;
  return {
    tensionN,
    lengthM,
    harmonic,
    frequencyHz: roundTo(trueFrequencyHz(setup, tensionN) + error, generator.resolutionHz),
  };
}

export type Trial = Numbered<Reading>;
export type Session = SharedSession<Reading>;
export const EMPTY_SESSION: Session = emptySession();

export function addTrial(session: Session, setup: MeasureSetup, tensionN: number): Session {
  const key = `${tensionN}|${setup.lengthM}|${setup.harmonic}`;
  return addReading(session, key, (attempt) => takeReading(setup, tensionN, attempt));
}
