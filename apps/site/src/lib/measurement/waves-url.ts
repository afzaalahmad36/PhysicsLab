// The waves Measure mode's query string: enough to reproduce the readings, and nothing that reveals the
// hidden value.
import { flagText, measureQuery, parseFlag, parseOnScaleClamped, parseSeed } from "./query";
import {
  DEFAULT_HARMONIC,
  DEFAULT_LENGTH_M,
  HARMONIC_SCALE,
  LENGTH_SCALE,
  type MeasureSetup,
} from "./waves-readings";

export interface MeasureUrl extends Omit<MeasureSetup, "seed"> {
  /** Absent when the link has no usable seed. */
  seed?: number | undefined;
}

export function parseMeasureUrl(search: string): MeasureUrl {
  const query = new URLSearchParams(search);
  return {
    seed: parseSeed(query),
    noise: parseFlag(query, "noise", true),
    lengthM: parseOnScaleClamped(query, "length", LENGTH_SCALE, DEFAULT_LENGTH_M),
    harmonic: parseOnScaleClamped(query, "n", HARMONIC_SCALE, DEFAULT_HARMONIC),
  };
}

export function serializeMeasureUrl(setup: MeasureSetup): string {
  return measureQuery({
    seed: String(setup.seed),
    noise: flagText(setup.noise),
    length: String(setup.lengthM),
    n: String(setup.harmonic),
  });
}
