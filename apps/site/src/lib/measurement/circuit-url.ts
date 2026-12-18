// The circuit Measure mode's query string: enough to reproduce the readings, and nothing that reveals the
// hidden value.
import { flagText, measureQuery, parseFlag, parseSeed } from "./query";
import type { MeasureSetup } from "./circuit-readings";

export interface MeasureUrl extends Omit<MeasureSetup, "seed"> {
  /** Absent when the link has no usable seed. */
  seed?: number | undefined;
}

export function parseMeasureUrl(search: string): MeasureUrl {
  const query = new URLSearchParams(search);
  return { seed: parseSeed(query), noise: parseFlag(query, "noise", true) };
}

export function serializeMeasureUrl(setup: MeasureSetup): string {
  return measureQuery({ seed: String(setup.seed), noise: flagText(setup.noise) });
}
