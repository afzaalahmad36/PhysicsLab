// The projectile tasks: what is hidden and how one trial is measured. Pure functions. The table of
// trials and the drawing of hidden values are shared (session.ts).
import { projectileFlightTimeS, projectileRangeM } from "@physicslab/physics-engine";
import {
  DEFAULT_G_MPS2,
  HEIGHT_LIMITS,
  INSTRUMENTS,
  MYSTERY_G,
  MYSTERY_SPEED,
  stopwatchReading,
  tapeReading,
  type Instruments,
} from "./instruments";
import { mixSeed, mulberry32 } from "./prng";
import {
  addReading,
  drawFrom,
  emptySession,
  parseOnScale,
  type Numbered,
  type Session as SharedSession,
} from "./session";

export { deleteTrial } from "./session";

export const TASKS = ["g", "speed"] as const;
/** "g": find gravity (task A). "speed": find the launch speed (task B). */
export type Task = (typeof TASKS)[number];

/**
 * Settings a task starts with. Task B turns mystery g on: with a known g, one tape reading would
 * give the speed by calculation, without any timing.
 */
export const TASK_PRESETS: Record<Task, { noise: boolean; mysteryG: boolean }> = {
  g: { noise: true, mysteryG: false },
  speed: { noise: true, mysteryG: true },
};

export interface MeasureSetup {
  /** Unsigned 32-bit integer. */
  seed: number;
  noise: boolean;
  mysteryG: boolean;
  task: Task;
}

// Separate streams, so that for example mystery g does not depend on the readings.
const STREAM = { g: 1, speed: 2, stopwatch: 3 };

/** The values the student is trying to find. Never shown before "Reveal". */
export function hiddenTruth(setup: MeasureSetup) {
  return {
    gravityMps2: setup.mysteryG ? drawFrom(setup.seed, STREAM.g, MYSTERY_G) : DEFAULT_G_MPS2,
    // Fixed for the reading set, and the same for both tasks.
    speedMps: drawFrom(setup.seed, STREAM.speed, MYSTERY_SPEED),
  };
}

/** A usable height, rounded to the tape's resolution, or undefined. */
export function parseHeight(input: string | number): number | undefined {
  return parseOnScale(input, HEIGHT_LIMITS);
}

/** True flight time and range of a horizontal launch from `heightM`. */
export function trueFlight(setup: MeasureSetup, heightM: number) {
  const { gravityMps2, speedMps } = hiddenTruth(setup);
  const params = { speedMps, angleRad: 0, gravityMps2, heightM };
  return { timeS: projectileFlightTimeS(params), rangeM: projectileRangeM(params) };
}

export interface Reading {
  heightM: number;
  timeS: number;
  rangeM: number;
}

/** The `attempt`-th reading (from 0) at a height. Same arguments, same reading. */
export function takeReading(
  setup: MeasureSetup,
  heightM: number,
  attempt: number,
  instruments: Instruments = INSTRUMENTS,
): Reading {
  const truth = trueFlight(setup, heightM);
  const key = Math.round(heightM / HEIGHT_LIMITS.resolution);
  const random = mulberry32(mixSeed(setup.seed, STREAM.stopwatch, key, attempt));
  return {
    heightM,
    timeS: stopwatchReading(truth.timeS, setup.noise, random, instruments.stopwatch),
    rangeM: tapeReading(truth.rangeM, instruments.tape),
  };
}

export type Trial = Numbered<Reading>;
export type Session = SharedSession<Reading>;
export const EMPTY_SESSION: Session = emptySession();

export function addTrial(session: Session, setup: MeasureSetup, heightM: number): Session {
  return addReading(session, String(heightM), (attempt) => takeReading(setup, heightM, attempt));
}

// "Clear all" is EMPTY_SESSION, which restarts the sequence of readings.
