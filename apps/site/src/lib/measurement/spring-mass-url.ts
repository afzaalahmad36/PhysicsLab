// The spring-mass Measure mode's query string: enough to reproduce the readings, and nothing that
// reveals the hidden values.
import { flagText, measureQuery, parseFlag, parseOnScaleClamped, parseSeed } from "./query";
import {
  AMPLITUDE_SCALE,
  DEFAULT_AMPLITUDE_M,
  DEFAULT_OSCILLATIONS,
  OSCILLATION_SCALE,
  type MeasureSetup,
} from "./spring-mass-readings";

export interface MeasureUrl extends Omit<MeasureSetup, "seed"> {
  /** Absent when the link has no usable seed. */
  seed?: number | undefined;
}

export function parseMeasureUrl(search: string): MeasureUrl {
  const query = new URLSearchParams(search);
  return {
    seed: parseSeed(query),
    noise: parseFlag(query, "noise", true),
    springMass: parseFlag(query, "spring", true),
    amplitudeM: parseOnScaleClamped(query, "amplitude", AMPLITUDE_SCALE, DEFAULT_AMPLITUDE_M),
    oscillations: parseOnScaleClamped(query, "n", OSCILLATION_SCALE, DEFAULT_OSCILLATIONS),
  };
}

export function serializeMeasureUrl(setup: MeasureSetup): string {
  return measureQuery({
    seed: String(setup.seed),
    noise: flagText(setup.noise),
    spring: flagText(setup.springMass),
    amplitude: String(setup.amplitudeM),
    n: String(setup.oscillations),
  });
}
