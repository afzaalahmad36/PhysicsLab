import {
  projectileFlightTimeS,
  projectileModel,
  simulate,
  type ProjectileParams,
} from "@physicslab/physics-engine";

/** Values as the user sees them: angle in degrees (PLAN §7.1 defaults). */
export const DEFAULTS = {
  speedMps: 25,
  angleDeg: 45,
  gravityMps2: 9.81,
  heightM: 0,
};

const params: ProjectileParams = {
  speedMps: DEFAULTS.speedMps,
  angleRad: (DEFAULTS.angleDeg * Math.PI) / 180,
  gravityMps2: DEFAULTS.gravityMps2,
  heightM: DEFAULTS.heightM,
};

/** Analytical solver: the default display for ideal cases (PLAN §6.4). */
export function runDefaultProjectile() {
  const trace = simulate(projectileModel, params, {
    solver: "analytical",
    dt: 0.01,
    // Past the landing, so the run ends at the landing event.
    tMax: projectileFlightTimeS(params) + 1,
  });
  const landed = trace.events.find((event) => event.type === "landed");
  const rangeM = landed?.state.xM;
  const { xM, yM } = trace.channels;
  if (!landed || rangeM === undefined || !xM || !yM) {
    throw new Error("Default projectile did not land");
  }
  return { xM, yM, rangeM, flightTimeS: landed.t };
}
