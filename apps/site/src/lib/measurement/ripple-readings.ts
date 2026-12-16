// The ripple tank "find the wavelength" task: what is hidden and how one trial is measured. Pure functions.
// Formulas: docs/validation/measurement.md.
import { rippleLineXM } from "@physicslab/physics-engine";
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

/** Distance d between the sources, metres. */
export const SEPARATION_SCALE: Scale = { min: 0.06, max: 0.2, resolution: 0.005 };
/** Distance L from the line of the sources to the measuring line, metres. */
export const DISTANCE_SCALE: Scale = { min: 0.1, max: 0.25, resolution: 0.01 };
/** The order m of an antinodal line: positive on source 2's side. */
export const ORDER_SCALE: Scale = { min: -20, max: 20, resolution: 1 };
export const DEFAULT_SEPARATION_M = 0.1;
export const DEFAULT_DISTANCE_M = 0.2;
/** How far the measuring line reaches on each side of the middle, metres. */
export const REACH_M = 0.4;
/** Wavelength, metres. Hidden until the reveal. */
export const MYSTERY_WAVELENGTH = { min: 0.01, max: 0.03, step: 0.0005 };

/** The tape along the measuring line: how well a student places the middle of a line. */
export const TAPE_X = { sigmaM: 0.002, resolutionM: 0.001 };
export type TapeX = typeof TAPE_X;

export interface MeasureSetup {
  /** Unsigned 32-bit integer. */
  seed: number;
  noise: boolean;
  separationM: number;
  distanceM: number;
}

// Streams of its own, unlike the other labs'.
const STREAM = { wavelength: 401, tape: 403 };

/** What the student is trying to find. Never shown before "Reveal". */
export function hiddenTruth(setup: Pick<MeasureSetup, "seed">) {
  return { wavelengthM: drawFrom(setup.seed, STREAM.wavelength, MYSTERY_WAVELENGTH) };
}

export const parseOrder = (input: string | number) => parseOnScale(input, ORDER_SCALE);

/**
 * x where the line of order m crosses the measuring line. Undefined when there is no such line
 * (|m|λ ≥ d) or it crosses beyond the reach of the measuring line. Hidden like λ.
 */
export function trueLineXM(setup: MeasureSetup, order: number): number | undefined {
  // r(source 1) − r(source 2) = mλ, which is the engine's Δ = r₂ − r₁ = −mλ.
  const pathDifferenceM = -order * hiddenTruth(setup).wavelengthM;
  if (!(Math.abs(pathDifferenceM) < setup.separationM - 1e-9)) return undefined;
  // Adding zero turns the middle line's −0 into 0.
  const xM = rippleLineXM(setup.separationM, pathDifferenceM, setup.distanceM) + 0;
  return Math.abs(xM) <= REACH_M ? xM : undefined;
}

export interface Reading {
  order: number;
  separationM: number;
  distanceM: number;
  /** Position of the line along the measuring line, as read from the tape. */
  xM: number;
}

/** The `attempt`-th reading (from 0) of one line, or undefined if there is no line to read. */
export function takeReading(
  setup: MeasureSetup,
  order: number,
  attempt: number,
  tape: TapeX = TAPE_X,
): Reading | undefined {
  const trueXM = trueLineXM(setup, order);
  if (trueXM === undefined) return undefined;
  const { seed, noise, separationM, distanceM } = setup;
  const random = mulberry32(
    mixSeed(
      seed,
      STREAM.tape,
      order,
      Math.round(separationM / SEPARATION_SCALE.resolution),
      Math.round(distanceM / DISTANCE_SCALE.resolution),
      attempt,
    ),
  );
  const error = noise ? tape.sigmaM * standardNormal(random) : 0;
  return { order, separationM, distanceM, xM: roundTo(trueXM + error, tape.resolutionM) + 0 };
}

export type Trial = Numbered<Reading>;
export type Session = SharedSession<Reading>;
export const EMPTY_SESSION: Session = emptySession();

/** The same session when there is no line of that order to read. */
export function addTrial(session: Session, setup: MeasureSetup, order: number): Session {
  if (trueLineXM(setup, order) === undefined) return session;
  const key = `${order}|${setup.separationM}|${setup.distanceM}`;
  return addReading(session, key, (attempt) => takeReading(setup, order, attempt) as Reading);
}
