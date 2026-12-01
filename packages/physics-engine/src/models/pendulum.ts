// Simple pendulum released from rest. See docs/validation/pendulum.md.
import type { Model } from "../types";

export interface PendulumParams {
  lengthM: number;
  gravityMps2: number;
  /** Release angle from the downward vertical, radians. Zero or more, below π. */
  amplitudeRad: number;
  /** Damping coefficient c in θ'' = -(g/L) sin θ - c θ', 1/s. Zero or more; default 0. */
  dampingPerS?: number;
}

export interface PendulumState {
  thetaRad: number;
  omegaRadPs: number;
}

function assertLengthAndGravity(lengthM: number, gravityMps2: number): void {
  if (!(Number.isFinite(lengthM) && lengthM > 0)) throw new RangeError("lengthM must be positive");
  if (!(Number.isFinite(gravityMps2) && gravityMps2 > 0)) {
    throw new RangeError("gravityMps2 must be positive");
  }
}

function assertAmplitude(amplitudeRad: number): void {
  if (!(amplitudeRad >= 0 && amplitudeRad < Math.PI)) {
    throw new RangeError("amplitudeRad must be zero or more and below pi");
  }
}

function initialState(p: PendulumParams): PendulumState {
  assertLengthAndGravity(p.lengthM, p.gravityMps2);
  assertAmplitude(p.amplitudeRad);
  const c = p.dampingPerS ?? 0;
  if (!(Number.isFinite(c) && c >= 0)) throw new RangeError("dampingPerS must be zero or more");
  return { thetaRad: p.amplitudeRad, omegaRadPs: 0 };
}

/** Small-angle closed form, underdamped only. */
function analytical(p: PendulumParams, t: number): PendulumState {
  const { thetaRad: amplitudeRad } = initialState(p);
  const c = p.dampingPerS ?? 0;
  const omega0Squared = p.gravityMps2 / p.lengthM;
  const dampedSquared = omega0Squared - (c * c) / 4;
  if (!(dampedSquared > 0)) {
    throw new RangeError("The analytical solution needs dampingPerS below 2 sqrt(g / L)");
  }
  const omegaD = Math.sqrt(dampedSquared);
  const envelope = amplitudeRad * Math.exp((-c * t) / 2);
  const cos = Math.cos(omegaD * t);
  const sin = Math.sin(omegaD * t);
  return {
    thetaRad: envelope * (cos + (c / (2 * omegaD)) * sin),
    omegaRadPs: -envelope * (omega0Squared / omegaD) * sin,
  };
}

export const pendulumModel: Model<PendulumParams, PendulumState> = {
  id: "pendulum",
  velocityKeys: ["omegaRadPs"],
  initialState,
  derivative: (s, p) => ({
    thetaRad: s.omegaRadPs,
    omegaRadPs:
      -(p.gravityMps2 / p.lengthM) * Math.sin(s.thetaRad) - (p.dampingPerS ?? 0) * s.omegaRadPs,
  }),
  analytical,
  events: [
    // Either direction of ω changing sign.
    ...(["rising", "falling"] as const).map((direction) => ({
      type: "turningPoint",
      value: (s: PendulumState) => s.omegaRadPs,
      direction,
      terminal: false,
      snap: (s: PendulumState) => ({ ...s, omegaRadPs: 0 }),
    })),
    {
      type: "zeroCrossing",
      value: (s) => s.thetaRad,
      direction: "rising",
      terminal: false,
      snap: (s) => ({ ...s, thetaRad: 0 }),
    },
  ],
  invariants: {
    // Energy per unit mass, J/kg, zero at the lowest point: ½ L² ω² + g L (1 − cos θ).
    energyJPerKg: (s, p) =>
      0.5 * p.lengthM ** 2 * s.omegaRadPs ** 2 +
      p.gravityMps2 * p.lengthM * (1 - Math.cos(s.thetaRad)),
  },
};

/** T₀ = 2π √(L/g) */
export function pendulumSmallAnglePeriodS(lengthM: number, gravityMps2: number): number {
  assertLengthAndGravity(lengthM, gravityMps2);
  return 2 * Math.PI * Math.sqrt(lengthM / gravityMps2);
}

/** Undamped period at any amplitude: T = T₀ / AGM(1, cos(θ₀/2)). */
export function pendulumExactPeriodS(
  lengthM: number,
  gravityMps2: number,
  amplitudeRad: number,
): number {
  assertAmplitude(amplitudeRad);
  let a = 1;
  let b = Math.cos(amplitudeRad / 2);
  // The AGM converges quadratically; the count is only a guard.
  for (let i = 0; i < 40 && a - b > a * 4 * Number.EPSILON; i++) {
    [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
  }
  return pendulumSmallAnglePeriodS(lengthM, gravityMps2) / a;
}
