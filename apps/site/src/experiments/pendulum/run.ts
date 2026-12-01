// Both pendulums for one setting: the chosen solver on the full equation, and the small-angle
// formula. Simulate, then play back (ADR-003).
import {
  pendulumExactPeriodS,
  pendulumModel,
  pendulumSmallAnglePeriodS,
  simulate,
  type PendulumParams,
} from "@physicslab/physics-engine";
import { DEFAULT_PARAMS, type Mode, type Params, type Solver } from "./definition";

/** A long run takes longer steps rather than more of them, so that sliders stay responsive. */
export const MAX_STEPS = 20_000;
const RAD_PER_DEG = Math.PI / 180;

export interface Settings extends Params {
  solver: Solver;
}

/** What actually runs: damping, solver and time step can only be changed in Advanced. */
export function effectiveSettings(mode: Mode, params: Params, solver: Solver): Settings {
  if (mode === "advanced") return { ...params, solver };
  return {
    ...params,
    dampingPerS: DEFAULT_PARAMS.dampingPerS,
    dtMs: DEFAULT_PARAMS.dtMs,
    solver: "rk4",
  };
}

/** The step used: the chosen one, or run length / 20,000 if that is longer. */
export function stepS(durationS: number, chosenS: number): number {
  return Math.max(chosenS, durationS / MAX_STEPS);
}

export interface PendulumRun {
  settings: Settings;
  /** Sample times, shared by both pendulums. */
  t: Float64Array;
  /** The chosen solver. */
  thetaDeg: Float64Array;
  /** The small-angle formula. */
  smallDeg: Float64Array;
  /** Energy per unit mass of the chosen solver, J/kg. */
  energyJPerKg: Float64Array;
  durationS: number;
  /** Undamped periods: exact (any amplitude) and small angle. */
  exactPeriodS: number;
  smallPeriodS: number;
  chosenDtS: number;
  dtS: number;
  /** Largest angle either pendulum reaches, degrees. Explicit Euler can exceed the amplitude. */
  maxAbsDeg: number;
  /** Change of energy relative to the start; null for the formula, which does not conserve it. */
  energyChange: { end: number; largest: number } | null;
  /** Time taken to compute this run, milliseconds. */
  computeMs: number;
}

export function runPendulum(settings: Settings, nowMs: () => number = () => 0): PendulumRun {
  const startMs = nowMs();
  const params: PendulumParams = {
    lengthM: settings.lengthM,
    gravityMps2: settings.gravityMps2,
    amplitudeRad: settings.amplitudeDeg * RAD_PER_DEG,
    dampingPerS: settings.dampingPerS,
  };
  const exactPeriodS = pendulumExactPeriodS(
    params.lengthM,
    params.gravityMps2,
    params.amplitudeRad,
  );
  const durationS = settings.periods * exactPeriodS;
  const chosenDtS = settings.dtMs / 1000;
  const dtS = stepS(durationS, chosenDtS);
  const options = { dt: dtS, tMax: durationS };

  const chosen = simulate(pendulumModel, params, { solver: settings.solver, ...options });
  const small =
    settings.solver === "analytical"
      ? chosen
      : simulate(pendulumModel, params, { solver: "analytical", ...options });

  const channel = (trace: typeof chosen, name: string) => trace.channels[name] as Float64Array;
  const degrees = (values: Float64Array) => values.map((v) => v / RAD_PER_DEG);
  const thetaDeg = degrees(channel(chosen, "thetaRad"));
  const smallDeg = degrees(channel(small, "thetaRad"));
  const energyJPerKg = channel(chosen, "energyJPerKg");

  const largestAbs = (values: Float64Array) =>
    values.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
  const startEnergy = energyJPerKg[0] as number;
  const change = energyJPerKg.map((e) => e / startEnergy - 1);

  return {
    settings,
    t: chosen.t,
    thetaDeg,
    smallDeg,
    energyJPerKg,
    durationS,
    exactPeriodS,
    smallPeriodS: pendulumSmallAnglePeriodS(params.lengthM, params.gravityMps2),
    chosenDtS,
    dtS,
    maxAbsDeg: Math.max(largestAbs(thetaDeg), largestAbs(smallDeg)),
    energyChange:
      settings.solver === "analytical"
        ? null
        : { end: change[change.length - 1] as number, largest: largestAbs(change) },
    computeMs: nowMs() - startMs,
  };
}
