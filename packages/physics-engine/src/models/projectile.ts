// Ideal projectile (no drag) with launch height. See docs/validation/projectile.md.
import type { Model } from "../types";

export interface ProjectileParams {
  speedMps: number;
  /** Launch angle above the horizontal, radians. */
  angleRad: number;
  gravityMps2: number;
  /** Launch height above the landing level, metres. Zero or more. */
  heightM: number;
}

export interface ProjectileState {
  xM: number;
  yM: number;
  vxMps: number;
  vyMps: number;
}

function assertValid({ speedMps, angleRad, gravityMps2, heightM }: ProjectileParams): void {
  if (![speedMps, angleRad, gravityMps2, heightM].every(Number.isFinite)) {
    throw new RangeError("Projectile parameters must be finite numbers");
  }
  if (speedMps < 0) throw new RangeError("speedMps must be zero or more");
  if (gravityMps2 <= 0) throw new RangeError("gravityMps2 must be positive");
  if (heightM < 0) throw new RangeError("heightM must be zero or more");
}

function initialState(p: ProjectileParams): ProjectileState {
  assertValid(p);
  return {
    xM: 0,
    yM: p.heightM,
    vxMps: p.speedMps * Math.cos(p.angleRad),
    vyMps: p.speedMps * Math.sin(p.angleRad),
  };
}

export const projectileModel: Model<ProjectileParams, ProjectileState> = {
  id: "projectile",
  velocityKeys: ["vxMps", "vyMps"],
  initialState,
  derivative: (s, p) => ({ xM: s.vxMps, yM: s.vyMps, vxMps: 0, vyMps: -p.gravityMps2 }),
  analytical: (p, t) => {
    const start = initialState(p);
    return {
      xM: start.vxMps * t,
      yM: start.yM + start.vyMps * t - (p.gravityMps2 * t * t) / 2,
      vxMps: start.vxMps,
      vyMps: start.vyMps - p.gravityMps2 * t,
    };
  },
  events: [
    {
      type: "landed",
      value: (s) => s.yM,
      direction: "falling",
      snap: (s) => ({ ...s, yM: 0 }),
    },
  ],
};

/** T = (u sin θ + √(u² sin² θ + 2gh)) / g  (PLAN §6.5) */
export function projectileFlightTimeS(p: ProjectileParams): number {
  const { vyMps } = initialState(p);
  return (vyMps + Math.sqrt(vyMps * vyMps + 2 * p.gravityMps2 * p.heightM)) / p.gravityMps2;
}

/** R = u cos θ · T */
export function projectileRangeM(p: ProjectileParams): number {
  return initialState(p).vxMps * projectileFlightTimeS(p);
}

/** H = h + (u sin θ)² / 2g for an upward launch, otherwise h. */
export function projectileMaxHeightM(p: ProjectileParams): number {
  const upwardMps = Math.max(initialState(p).vyMps, 0);
  return p.heightM + (upwardMps * upwardMps) / (2 * p.gravityMps2);
}

/** v = √(u² + 2gh): the same for every launch angle. */
export function projectileImpactSpeedMps(p: ProjectileParams): number {
  assertValid(p);
  return Math.sqrt(p.speedMps * p.speedMps + 2 * p.gravityMps2 * p.heightM);
}

/** Direction of travel at landing, radians below the horizontal. */
export function projectileImpactAngleRad(p: ProjectileParams): number {
  const { vxMps, vyMps } = initialState(p);
  const downwardMps = Math.sqrt(vyMps * vyMps + 2 * p.gravityMps2 * p.heightM);
  return Math.atan2(downwardMps, vxMps);
}

/** Launch angle giving the longest range: θ* = atan(u / √(u² + 2gh)). */
export function projectileBestAngleRad(
  p: Pick<ProjectileParams, "speedMps" | "gravityMps2" | "heightM">,
): number {
  assertValid({ ...p, angleRad: 0 });
  // At zero speed every angle gives zero range, so there is no best angle.
  if (p.speedMps === 0) throw new RangeError("speedMps must be positive");
  return Math.atan(p.speedMps / Math.sqrt(p.speedMps ** 2 + 2 * p.gravityMps2 * p.heightM));
}

/**
 * Lowest launch speed whose maximum height reaches `targetHeightM`: u = √(2g(H − h)), launched
 * vertically. Zero when the target is not above the launch height: any speed reaches it.
 */
export function projectileMinSpeedForHeightMps(
  targetHeightM: number,
  p: Pick<ProjectileParams, "gravityMps2" | "heightM">,
): number {
  assertValid({ ...p, speedMps: 0, angleRad: 0 });
  if (!Number.isFinite(targetHeightM)) throw new RangeError("targetHeightM must be finite");
  return Math.sqrt(2 * p.gravityMps2 * Math.max(targetHeightM - p.heightM, 0));
}
