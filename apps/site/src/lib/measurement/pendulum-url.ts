// The pendulum Measure mode's query string: enough to reproduce the readings, and nothing that
// reveals the hidden values.
import { flagText, measureQuery, parseFlag, parseSeed } from "./query";
import { roundTo } from "./instruments";
import type { Scale } from "./session";
import {
  AMPLITUDE_SCALE,
  DEFAULT_AMPLITUDE_DEG,
  DEFAULT_OSCILLATIONS,
  OSCILLATION_SCALE,
  type MeasureSetup,
} from "./pendulum-readings";

export interface MeasureUrl extends Omit<MeasureSetup, "seed"> {
  /** Absent when the link has no usable seed. */
  seed?: number | undefined;
}

/** Out-of-range values are clamped; unusable ones take the default. */
function whole(query: URLSearchParams, name: string, scale: Scale, fallback: number): number {
  const text = query.get(name)?.trim() ?? "";
  const value = /^[+-]?\d+(\.\d+)?$/.test(text) ? Number(text) : fallback;
  return roundTo(Math.min(scale.max, Math.max(scale.min, value)), scale.resolution);
}

export function parseMeasureUrl(search: string): MeasureUrl {
  const query = new URLSearchParams(search);
  return {
    seed: parseSeed(query),
    noise: parseFlag(query, "noise", true),
    mysteryG: parseFlag(query, "mystery", true),
    amplitudeDeg: whole(query, "amplitude", AMPLITUDE_SCALE, DEFAULT_AMPLITUDE_DEG),
    oscillations: whole(query, "n", OSCILLATION_SCALE, DEFAULT_OSCILLATIONS),
  };
}

export function serializeMeasureUrl(setup: MeasureSetup): string {
  return measureQuery({
    seed: String(setup.seed),
    noise: flagText(setup.noise),
    mystery: flagText(setup.mysteryG),
    amplitude: String(setup.amplitudeDeg),
    n: String(setup.oscillations),
  });
}
