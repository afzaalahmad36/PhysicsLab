// The parts of a Measure mode query string that every experiment has.
import { roundTo } from "./instruments";
import type { Scale } from "./session";
const SEED = /^\d{1,10}$/;
const MAX_SEED = 0xffffffff;

/** Undefined when the link has no usable seed. */
export function parseSeed(query: URLSearchParams): number | undefined {
  const text = query.get("seed") ?? "";
  const seed = SEED.test(text) ? Number(text) : undefined;
  return seed !== undefined && seed <= MAX_SEED ? seed : undefined;
}

/** A flag that is absent or unreadable takes the preset. */
export function parseFlag(query: URLSearchParams, name: string, preset: boolean): boolean {
  const value = query.get(name);
  return value === "1" ? true : value === "0" ? false : preset;
}

/** A number on a scale: out-of-range values are clamped; unusable ones take the default. */
export function parseOnScaleClamped(
  query: URLSearchParams,
  name: string,
  scale: Scale,
  fallback: number,
): number {
  const text = query.get(name)?.trim() ?? "";
  const value = /^[+-]?\d+(\.\d+)?$/.test(text) ? Number(text) : fallback;
  return roundTo(Math.min(scale.max, Math.max(scale.min, value)), scale.resolution);
}

export const flagText = (value: boolean): string => (value ? "1" : "0");

export function measureQuery(entries: Record<string, string>): string {
  return `?${new URLSearchParams({ v: "1", mode: "measure", ...entries }).toString()}`;
}
