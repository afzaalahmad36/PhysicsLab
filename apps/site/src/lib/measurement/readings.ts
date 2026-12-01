// What is hidden, how one trial is measured, and the table of trials. Pure functions.
import { projectileFlightTimeS, projectileRangeM } from "@physicslab/physics-engine";
import {
  DEFAULT_G_MPS2,
  HEIGHT_LIMITS,
  INSTRUMENTS,
  MYSTERY_G,
  MYSTERY_SPEED,
  roundTo,
  stopwatchReading,
  tapeReading,
  type Instruments,
} from "./instruments";
import { mixSeed, mulberry32 } from "./prng";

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

function drawn(seed: number, stream: number, range: { min: number; max: number; step: number }) {
  const count = Math.round((range.max - range.min) / range.step) + 1;
  const index = Math.floor(mulberry32(mixSeed(seed, stream))() * count);
  return roundTo(range.min + index * range.step, range.step);
}

/** The values the student is trying to find. Never shown before "Reveal". */
export function hiddenTruth(setup: MeasureSetup) {
  return {
    gravityMps2: setup.mysteryG ? drawn(setup.seed, STREAM.g, MYSTERY_G) : DEFAULT_G_MPS2,
    // Fixed for the reading set, and the same for both tasks.
    speedMps: drawn(setup.seed, STREAM.speed, MYSTERY_SPEED),
  };
}

/** A usable height, rounded to the tape's resolution, or undefined. */
export function parseHeight(input: string | number): number | undefined {
  const value = typeof input === "string" && input.trim() === "" ? Number.NaN : Number(input);
  if (!Number.isFinite(value)) return undefined;
  const rounded = roundTo(value, HEIGHT_LIMITS.resolution);
  return rounded >= HEIGHT_LIMITS.min && rounded <= HEIGHT_LIMITS.max ? rounded : undefined;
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

export interface Trial extends Reading {
  number: number;
}

export interface Session {
  trials: Trial[];
  /** Readings taken at each height so far, including deleted ones. */
  attempts: Record<string, number>;
  nextNumber: number;
}

export const EMPTY_SESSION: Session = { trials: [], attempts: {}, nextNumber: 1 };

export function addTrial(session: Session, setup: MeasureSetup, heightM: number): Session {
  const attempt = session.attempts[String(heightM)] ?? 0;
  const trial = { number: session.nextNumber, ...takeReading(setup, heightM, attempt) };
  return {
    trials: [...session.trials, trial],
    attempts: { ...session.attempts, [String(heightM)]: attempt + 1 },
    nextNumber: session.nextNumber + 1,
  };
}

/** Deleting does not allow a re-roll: the next reading at that height is still a new one. */
export function deleteTrial(session: Session, number: number): Session {
  return { ...session, trials: session.trials.filter((trial) => trial.number !== number) };
}

// "Clear all" is EMPTY_SESSION, which restarts the sequence of readings.
