// Turns UI parameters into a trace and results. Degrees are converted to radians here.
import {
  projectileFlightTimeS,
  projectileImpactAngleRad,
  projectileImpactSpeedMps,
  projectileMaxHeightM,
  projectileModel,
  projectileRangeM,
  simulate,
  type ProjectileParams,
} from "@physicslab/physics-engine";
import type { Params } from "./definition";

/** Samples per flight, so very short and very long flights both draw smoothly. */
const SAMPLES_PER_FLIGHT = 500;
/** Step for a flight of zero length (horizontal launch from the ground). */
const FALLBACK_DT_S = 0.01;

const RAD_PER_DEG = Math.PI / 180;

export interface Results {
  rangeM: number;
  flightTimeS: number;
  maxHeightM: number;
  impactSpeedMps: number;
  /** Below the horizontal. */
  impactAngleDeg: number;
}

export interface ProjectileRun {
  t: Float64Array;
  xM: Float64Array;
  yM: Float64Array;
  vxMps: Float64Array;
  vyMps: Float64Array;
  durationS: number;
  results: Results;
}

export function toEngineParams(params: Params): ProjectileParams {
  return {
    speedMps: params.speedMps,
    angleRad: params.angleDeg * RAD_PER_DEG,
    gravityMps2: params.gravityMps2,
    heightM: params.heightM,
  };
}

/** Analytical solver: the default for ideal cases (PLAN §6.4). */
export function runProjectile(params: Params): ProjectileRun {
  const engineParams = toEngineParams(params);
  const flightTimeS = projectileFlightTimeS(engineParams);
  const dt = flightTimeS > 0 ? flightTimeS / SAMPLES_PER_FLIGHT : FALLBACK_DT_S;
  const trace = simulate(projectileModel, engineParams, {
    solver: "analytical",
    dt,
    // Past the landing, so the run ends at the landing event.
    tMax: flightTimeS + 2 * dt,
  });

  const { xM, yM, vxMps, vyMps } = trace.channels;
  if (!xM || !yM || !vxMps || !vyMps || trace.events[0]?.type !== "landed") {
    throw new Error("Projectile run did not land");
  }

  return {
    t: trace.t,
    xM,
    yM,
    vxMps,
    vyMps,
    durationS: trace.events[0].t,
    results: {
      rangeM: projectileRangeM(engineParams),
      flightTimeS,
      maxHeightM: projectileMaxHeightM(engineParams),
      impactSpeedMps: projectileImpactSpeedMps(engineParams),
      impactAngleDeg: projectileImpactAngleRad(engineParams) / RAD_PER_DEG,
    },
  };
}
