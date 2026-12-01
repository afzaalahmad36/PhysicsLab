// Parameter values from controls and links. Input is never trusted.
import * as z from "zod/mini";

const DECIMAL = /^[+-]?(\d+(\.\d*)?|\.\d+)(e[+-]?\d+)?$/i;
const MAX_INPUT_LENGTH = 32;

/** A finite number from a number or a plain decimal string, otherwise undefined. */
function toNumber(input: unknown): number | undefined {
  if (typeof input === "number") return Number.isFinite(input) ? input : undefined;
  if (typeof input !== "string" || input.length > MAX_INPUT_LENGTH) return undefined;
  const text = input.trim();
  if (!DECIMAL.test(text)) return undefined;
  const value = Number(text);
  return Number.isFinite(value) ? value : undefined;
}

export interface ParamSpec {
  min: number;
  max: number;
  defaultValue: number;
}

/** Accepts anything: unusable input becomes the default, out-of-range input is clamped. */
export function clampedParam({ min, max, defaultValue }: ParamSpec) {
  return z.pipe(
    z.transform((input: unknown) => Math.min(max, Math.max(min, toNumber(input) ?? defaultValue))),
    z.number().check(z.gte(min), z.lte(max)),
  );
}
