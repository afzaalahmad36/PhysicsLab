// The circuit "find the resistance" task: what is hidden and how one trial is measured. Pure functions.
// Formulas: docs/validation/measurement.md. The circuit is one resistor on an ideal source, so the true current
// is the engine's solveCircuit.
import { solveCircuit } from "@physicslab/physics-engine";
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

/** The source voltage a student sets, volts. 0 V is left out: it gives no information. */
export const VOLTAGE_SCALE: Scale = { min: 0.5, max: 12, resolution: 0.5 };
export const DEFAULT_VOLTAGE_V = 6;
/** Resistance, ohms. Hidden until the reveal. */
export const MYSTERY_RESISTANCE = { min: 10, max: 1000, step: 5 };

/** Voltmeter and ammeter. The ammeter's error is a fraction of the reading plus a fixed part. */
export interface Meters {
  voltmeter: { sigmaV: number; resolutionV: number };
  ammeter: { sigmaFraction: number; sigmaA: number; resolutionA: number };
}

export const METERS: Meters = {
  voltmeter: { sigmaV: 0.02, resolutionV: 0.01 },
  ammeter: { sigmaFraction: 0.005, sigmaA: 0.0005, resolutionA: 0.001 },
};

export interface MeasureSetup {
  /** Unsigned 32-bit integer. */
  seed: number;
  noise: boolean;
}

// Streams of its own, unlike the other labs'.
const STREAM = { resistance: 501, meters: 503 };

/** What the student is trying to find. Never shown before "Reveal". */
export function hiddenTruth(setup: Pick<MeasureSetup, "seed">) {
  return { resistanceOhm: drawFrom(setup.seed, STREAM.resistance, MYSTERY_RESISTANCE) };
}

export const parseVoltage = (input: string | number) => parseOnScale(input, VOLTAGE_SCALE);

export interface Reading {
  /** The source voltage that was set. */
  setVoltageV: number;
  /** What the voltmeter shows across the resistor. */
  voltageV: number;
  /** What the ammeter shows. Can be negative at a small current: readings are not clamped. */
  currentA: number;
}

/** The `attempt`-th reading (from 0) at one source voltage. */
export function takeReading(
  setup: MeasureSetup,
  setVoltageV: number,
  attempt: number,
  meters: Meters = METERS,
): Reading {
  const { resistanceOhm } = hiddenTruth(setup);
  const { totalCurrentA: trueCurrentA } = solveCircuit({
    layout: "single",
    sourceVoltageV: setVoltageV,
    resistor1Ohm: resistanceOhm,
  });
  const random = mulberry32(
    mixSeed(setup.seed, STREAM.meters, Math.round(setVoltageV / VOLTAGE_SCALE.resolution), attempt),
  );
  const { voltmeter, ammeter } = meters;
  const voltageError = setup.noise ? voltmeter.sigmaV * standardNormal(random) : 0;
  const currentSigmaA = ammeter.sigmaFraction * trueCurrentA + ammeter.sigmaA;
  const currentError = setup.noise ? currentSigmaA * standardNormal(random) : 0;
  return {
    setVoltageV,
    voltageV: roundTo(setVoltageV + voltageError, voltmeter.resolutionV) + 0,
    currentA: roundTo(trueCurrentA + currentError, ammeter.resolutionA) + 0,
  };
}

export type Trial = Numbered<Reading>;
export type Session = SharedSession<Reading>;
export const EMPTY_SESSION: Session = emptySession();

export function addTrial(session: Session, setup: MeasureSetup, setVoltageV: number): Session {
  return addReading(session, String(setVoltageV), (attempt) => takeReading(setup, setVoltageV, attempt));
}
