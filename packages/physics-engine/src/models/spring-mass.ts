// Mass on a horizontal spring with damping proportional to velocity. See
// docs/validation/spring-mass.md.
import type { Model } from "../types";

export interface SpringMassParams {
  massKg: number;
  stiffnessNPerM: number;
  /** Damping coefficient c in m x'' = -k x - c x', kg/s. Zero or more. */
  dampingKgPerS: number;
  /** Release displacement from equilibrium, metres. Zero or more. */
  amplitudeM: number;
  /** Velocity at release, m/s. Default 0: released from rest. */
  initialVelocityMps?: number;
}

export interface SpringMassState {
  xM: number;
  vMps: number;
}

export type DampingRegime = "underdamped" | "critical" | "overdamped";

/** |c / c_c − 1| up to this counts as critical, so rounding in 2√(mk) does not matter. */
const CRITICAL_TOLERANCE = 1e-12;

function assertMassAndStiffness(massKg: number, stiffnessNPerM: number): void {
  if (!(Number.isFinite(massKg) && massKg > 0)) throw new RangeError("massKg must be positive");
  if (!(Number.isFinite(stiffnessNPerM) && stiffnessNPerM > 0)) {
    throw new RangeError("stiffnessNPerM must be positive");
  }
}

function assertDamping(dampingKgPerS: number): void {
  if (!(Number.isFinite(dampingKgPerS) && dampingKgPerS >= 0)) {
    throw new RangeError("dampingKgPerS must be zero or more");
  }
}

function initialState(p: SpringMassParams): SpringMassState {
  assertMassAndStiffness(p.massKg, p.stiffnessNPerM);
  assertDamping(p.dampingKgPerS);
  if (!(Number.isFinite(p.amplitudeM) && p.amplitudeM >= 0)) {
    throw new RangeError("amplitudeM must be zero or more");
  }
  const vMps = p.initialVelocityMps ?? 0;
  if (!Number.isFinite(vMps)) throw new RangeError("initialVelocityMps must be a finite number");
  return { xM: p.amplitudeM, vMps };
}

/** c_c = 2 √(m k) */
export function springMassCriticalDampingKgPerS(massKg: number, stiffnessNPerM: number): number {
  assertMassAndStiffness(massKg, stiffnessNPerM);
  return 2 * Math.sqrt(massKg * stiffnessNPerM);
}

export function springMassDampingRegime(
  massKg: number,
  stiffnessNPerM: number,
  dampingKgPerS: number,
): DampingRegime {
  assertDamping(dampingKgPerS);
  const excess = dampingKgPerS / springMassCriticalDampingKgPerS(massKg, stiffnessNPerM) - 1;
  if (Math.abs(excess) <= CRITICAL_TOLERANCE) return "critical";
  return excess < 0 ? "underdamped" : "overdamped";
}

/** T₀ = 2π √(m/k), the undamped period. */
export function springMassPeriodS(massKg: number, stiffnessNPerM: number): number {
  assertMassAndStiffness(massKg, stiffnessNPerM);
  return 2 * Math.PI * Math.sqrt(massKg / stiffnessNPerM);
}

/** T_d = 2π / ω_d. Only underdamped motion has a period. */
export function springMassDampedPeriodS(
  massKg: number,
  stiffnessNPerM: number,
  dampingKgPerS: number,
): number {
  if (springMassDampingRegime(massKg, stiffnessNPerM, dampingKgPerS) !== "underdamped") {
    throw new RangeError("Critical and overdamped motion has no period");
  }
  const gamma = dampingKgPerS / (2 * massKg);
  return (2 * Math.PI) / Math.sqrt(stiffnessNPerM / massKg - gamma * gamma);
}

/** P = e^(−γt) C(t) and Q = e^(−γt) S(t) of the validation note. */
function basis(p: SpringMassParams, t: number): { p: number; q: number } {
  const gamma = p.dampingKgPerS / (2 * p.massKg);
  const omega0Squared = p.stiffnessNPerM / p.massKg;
  const regime = springMassDampingRegime(p.massKg, p.stiffnessNPerM, p.dampingKgPerS);
  if (regime === "underdamped") {
    const omegaD = Math.sqrt(omega0Squared - gamma * gamma);
    const envelope = Math.exp(-gamma * t);
    return { p: envelope * Math.cos(omegaD * t), q: (envelope * Math.sin(omegaD * t)) / omegaD };
  }
  if (regime === "critical") {
    const envelope = Math.exp(-gamma * t);
    return { p: envelope, q: envelope * t };
  }
  // Written with the two decay rates: cosh and sinh would overflow on long runs.
  const beta = Math.sqrt(gamma * gamma - omega0Squared);
  const fast = gamma + beta;
  const slowDecay = Math.exp((-omega0Squared / fast) * t);
  return {
    p: (slowDecay + Math.exp(-fast * t)) / 2,
    q: (slowDecay * -Math.expm1(-2 * beta * t)) / (2 * beta),
  };
}

function analytical(params: SpringMassParams, t: number): SpringMassState {
  const { xM, vMps } = initialState(params);
  const gamma = params.dampingKgPerS / (2 * params.massKg);
  const omega0Squared = params.stiffnessNPerM / params.massKg;
  const { p, q } = basis(params, t);
  return {
    xM: xM * p + (vMps + gamma * xM) * q,
    vMps: vMps * p - (omega0Squared * xM + gamma * vMps) * q,
  };
}

export const springMassModel: Model<SpringMassParams, SpringMassState> = {
  id: "spring-mass",
  velocityKeys: ["vMps"],
  initialState,
  derivative: (s, p) => ({
    xM: s.vMps,
    vMps: -(p.stiffnessNPerM * s.xM + p.dampingKgPerS * s.vMps) / p.massKg,
  }),
  analytical,
  events: [
    // Either direction of v changing sign.
    ...(["rising", "falling"] as const).map((direction) => ({
      type: "turningPoint",
      value: (s: SpringMassState) => s.vMps,
      direction,
      terminal: false,
      snap: (s: SpringMassState) => ({ ...s, vMps: 0 }),
    })),
    {
      type: "zeroCrossing",
      value: (s) => s.xM,
      direction: "rising",
      terminal: false,
      snap: (s) => ({ ...s, xM: 0 }),
    },
  ],
  invariants: {
    // E = ½ m v² + ½ k x², joules.
    energyJ: (s, p) => 0.5 * p.massKg * s.vMps ** 2 + 0.5 * p.stiffnessNPerM * s.xM ** 2,
  },
};
