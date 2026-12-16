// The ripple tank Measure mode's query string: enough to reproduce the readings, and nothing that reveals
// the hidden value.
import { flagText, measureQuery, parseFlag, parseOnScaleClamped, parseSeed } from "./query";
import {
  DEFAULT_DISTANCE_M,
  DEFAULT_SEPARATION_M,
  DISTANCE_SCALE,
  SEPARATION_SCALE,
  type MeasureSetup,
} from "./ripple-readings";

export interface MeasureUrl extends Omit<MeasureSetup, "seed"> {
  /** Absent when the link has no usable seed. */
  seed?: number | undefined;
}

export function parseMeasureUrl(search: string): MeasureUrl {
  const query = new URLSearchParams(search);
  return {
    seed: parseSeed(query),
    noise: parseFlag(query, "noise", true),
    separationM: parseOnScaleClamped(query, "d", SEPARATION_SCALE, DEFAULT_SEPARATION_M),
    distanceM: parseOnScaleClamped(query, "L", DISTANCE_SCALE, DEFAULT_DISTANCE_M),
  };
}

export function serializeMeasureUrl(setup: MeasureSetup): string {
  return measureQuery({
    seed: String(setup.seed),
    noise: flagText(setup.noise),
    d: String(setup.separationM),
    L: String(setup.distanceM),
  });
}
