// The single source for defaults, limits and validation: UI, URL parsing and tests all use it.
import * as z from "zod/mini";
import { clampedParam } from "../../lib/params";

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

const param = (name: ParamName) => clampedParam(PARAM_SPECS[name]);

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
