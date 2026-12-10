// One run of the mass on the spring. Simulate, then play back (ADR-003).
import {
  simulate,
  springMassDampedPeriodS,
  springMassDampingRegime,
  springMassModel,
  springMassPeriodS,
  type DampingRegime,
  type SpringMassParams,
} from "@physicslab/physics-engine";
import { stepS } from "../../lib/lab/step";
import { DEFAULT_PARAMS, type Mode, type Params, type Solver } from "./definition";

export interface Settings extends Params {
  solver: Solver;
}

/** What actually runs: solver and time step only in Advanced, damping in Free and Advanced. */
export function effectiveSettings(mode: Mode, params: Params, solver: Solver): Settings {
  if (mode === "advanced") return { ...params, solver };
  return {
    ...params,
    ...(mode === "guided" ? { dampingKgPerS: DEFAULT_PARAMS.dampingKgPerS } : {}),
    dtMs: DEFAULT_PARAMS.dtMs,
    solver: "rk4",
  };
}

export interface SpringMassRun {
  settings: Settings;
  t: Float64Array;
  xM: Float64Array;
  vMps: Float64Array;
  kineticJ: Float64Array;
  potentialJ: Float64Array;
  energyJ: Float64Array;
  durationS: number;
  regime: DampingRegime;
  /** 2π √(m/k). */
  undampedPeriodS: number;
  /** The period of the motion; null when it does not oscillate. */
  periodS: number | null;
  chosenDtS: number;
  dtS: number;
  /** Farthest from equilibrium, metres. Explicit Euler can exceed the amplitude. */
  maxAbsM: number;
  /** Change of energy relative to the start. */
  energyChange: { end: number; largest: number };
  /** Time taken to compute this run, milliseconds. */
  computeMs: number;
}

export function runSpringMass(settings: Settings, nowMs: () => number = () => 0): SpringMassRun {
  const startMs = nowMs();
  const { massKg, stiffnessNPerM, dampingKgPerS, amplitudeM } = settings;
  const params: SpringMassParams = { massKg, stiffnessNPerM, dampingKgPerS, amplitudeM };
  const regime = springMassDampingRegime(massKg, stiffnessNPerM, dampingKgPerS);
  const undampedPeriodS = springMassPeriodS(massKg, stiffnessNPerM);
  const durationS = settings.periods * undampedPeriodS;
  const chosenDtS = settings.dtMs / 1000;
  const dtS = stepS(durationS, chosenDtS);
  const trace = simulate(springMassModel, params, {
    solver: settings.solver,
    dt: dtS,
    tMax: durationS,
  });

  const channel = (name: string) => trace.channels[name] as Float64Array;
  const xM = channel("xM");
  const vMps = channel("vMps");
  const energyJ = channel("energyJ");
  const largestAbs = (values: Float64Array) =>
    values.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
  const startEnergy = energyJ[0] as number;
  const change = energyJ.map((e) => e / startEnergy - 1);

  return {
    settings,
    t: trace.t,
    xM,
    vMps,
    kineticJ: vMps.map((v) => 0.5 * massKg * v * v),
    potentialJ: xM.map((x) => 0.5 * stiffnessNPerM * x * x),
    energyJ,
    durationS,
    regime,
    undampedPeriodS,
    periodS:
      regime === "underdamped"
        ? springMassDampedPeriodS(massKg, stiffnessNPerM, dampingKgPerS)
        : null,
    chosenDtS,
    dtS,
    maxAbsM: largestAbs(xM),
    energyChange: { end: change[change.length - 1] as number, largest: largestAbs(change) },
    computeMs: nowMs() - startMs,
  };
}
