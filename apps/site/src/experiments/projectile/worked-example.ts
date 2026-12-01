// Every number in the theory page's worked example comes from here, computed by the engine.
import {
  projectileBestAngleRad,
  projectileFlightTimeS,
  projectileImpactAngleRad,
  projectileImpactSpeedMps,
  projectileMaxHeightM,
  projectileModel,
  projectileRangeM,
} from "@physicslab/physics-engine";
import { formatNumber } from "../../lib/format";
import type { Params } from "./definition";
import { toEngineParams } from "./run";

/** Chosen so that it does not give away the answer to a prediction or a challenge. */
export const WORKED_EXAMPLE: Params = {
  speedMps: 20,
  angleDeg: 30,
  gravityMps2: 9.81,
  heightM: 15,
};

const DEG_PER_RAD = 180 / Math.PI;

/** Unrounded values, in the units shown on the page. */
export function workedExampleNumbers() {
  const params = toEngineParams(WORKED_EXAMPLE);
  const start = projectileModel.initialState(params);
  const flightTimeS = projectileFlightTimeS(params);
  const end = projectileModel.analytical?.(params, flightTimeS);
  if (!end) throw new Error("The projectile model has no analytical solution");
  const bestAngleRad = projectileBestAngleRad(params);
  return {
    vx: start.vxMps,
    vy: start.vyMps,
    timeTop: start.vyMps / params.gravityMps2,
    maxHeight: projectileMaxHeightM(params),
    flightTime: flightTimeS,
    root: -end.vyMps,
    range: projectileRangeM(params),
    impactSpeed: projectileImpactSpeedMps(params),
    impactAngle: projectileImpactAngleRad(params) * DEG_PER_RAD,
    bestAngle: bestAngleRad * DEG_PER_RAD,
    bestRange: projectileRangeM({ ...params, angleRad: bestAngleRad }),
  };
}

/** The `{{name}}` placeholders of the page. */
export function workedExampleValues(): Record<string, string> {
  const { speedMps, angleDeg, gravityMps2, heightM } = WORKED_EXAMPLE;
  return {
    speed: String(speedMps),
    angle: String(angleDeg),
    gravity: String(gravityMps2),
    height: String(heightM),
    ...Object.fromEntries(
      Object.entries(workedExampleNumbers()).map(([name, value]) => [name, formatNumber(value, 2)]),
    ),
  };
}
