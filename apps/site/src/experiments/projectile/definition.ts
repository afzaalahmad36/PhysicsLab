// The single source for defaults, limits and validation: UI, URL parsing and tests all use it.
import * as z from "zod/mini";

/** Limits and defaults, in the units the user sees (degrees for the angle). */
export const PARAM_SPECS = {
  speedMps: { min: 1, max: 100, defaultValue: 25 },
  angleDeg: { min: 0, max: 90, defaultValue: 45 },
  gravityMps2: { min: 1, max: 25, defaultValue: 9.81 },
  heightM: { min: 0, max: 100, defaultValue: 0 },
} as const;

export type ParamName = keyof typeof PARAM_SPECS;

/** Step of each slider. Typed values and links are not limited to these. */
export const SLIDER_STEPS: Record<ParamName, number> = {
  speedMps: 0.5,
  angleDeg: 1,
  gravityMps2: 0.01,
  heightM: 0.5,
};

export const PARAM_NAMES = Object.keys(PARAM_SPECS) as ParamName[];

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

/** Accepts anything: unusable input becomes the default, out-of-range input is clamped. */
function param(name: ParamName) {
  const { min, max, defaultValue } = PARAM_SPECS[name];
  return z.pipe(
    z.transform((input: unknown) =>
      Math.min(max, Math.max(min, toNumber(input) ?? defaultValue)),
    ),
    z.number().check(z.gte(min), z.lte(max)),
  );
}

export const paramsSchema = z.object({
  speedMps: param("speedMps"),
  angleDeg: param("angleDeg"),
  gravityMps2: param("gravityMps2"),
  heightM: param("heightM"),
});

export type Params = z.output<typeof paramsSchema>;

export function parseParams(input: Partial<Record<ParamName, unknown>>): Params {
  return paramsSchema.parse({
    speedMps: input.speedMps,
    angleDeg: input.angleDeg,
    gravityMps2: input.gravityMps2,
    heightM: input.heightM,
  });
}

export const DEFAULT_PARAMS: Params = parseParams({});

export const MODES = ["guided", "free", "measure"] as const;
export type Mode = (typeof MODES)[number];
export const modeSchema = z.catch(z.enum(MODES), "guided");

export const projectileExperiment = {
  id: "projectile-motion",
  /** Bump when the meaning of a parameter changes; it is written into shared URLs. */
  version: 1,
} as const;
