// Every computed number on the spring-mass theory page comes from here, and from the engine.
import {
  simulate,
  springMassCriticalDampingKgPerS,
  springMassDampedPeriodS,
  springMassModel,
  springMassPeriodS,
} from "@physicslab/physics-engine";
import { formatNumber } from "../../lib/format";

/**
 * Chosen so that it gives away neither a prediction nor a hidden value of Measure mode (whose
 * spring has another mass).
 */
export const WORKED_EXAMPLE = {
  massKg: 0.8,
  stiffnessNPerM: 30,
  amplitudeM: 0.15,
  dampingKgPerS: 0.6,
  springMassKg: 0.12,
};

/** Unrounded values, in the units shown on the page. */
export function workedExampleNumbers() {
  const { massKg, stiffnessNPerM, amplitudeM, dampingKgPerS, springMassKg } = WORKED_EXAMPLE;
  const undamped = { massKg, stiffnessNPerM, amplitudeM, dampingKgPerS: 0 };
  const damped = { ...undamped, dampingKgPerS };
  const period = springMassPeriodS(massKg, stiffnessNPerM);
  const dampedPeriod = springMassDampedPeriodS(massKg, stiffnessNPerM, dampingKgPerS);
  const at = (params: typeof undamped, timeS: number) => {
    const state = springMassModel.analytical?.(params, timeS);
    if (!state) throw new Error("no analytical solution");
    return state;
  };
  const trace = simulate(springMassModel, undamped, { solver: "rk4", dt: 0.001, tMax: 0.001 });
  const heavyPeriod = springMassPeriodS(massKg + springMassKg / 3, stiffnessNPerM);
  const critical = springMassCriticalDampingKgPerS(massKg, stiffnessNPerM);
  return {
    omega: (2 * Math.PI) / period,
    period,
    frequency: 1 / period,
    // The speed is greatest a quarter of a period after release.
    maxSpeed: Math.abs(at(undamped, period / 4).vMps),
    energy: (trace.channels.energyJ as Float64Array)[0] as number,
    critical,
    gamma: dampingKgPerS / (2 * massKg),
    dampedOmega: (2 * Math.PI) / dampedPeriod,
    dampedPeriod,
    dampedLonger: (dampedPeriod / period - 1) * 100,
    /** How much of the swing is left after one damped period, per cent. */
    left: (Math.abs(at(damped, dampedPeriod).xM) / amplitudeM) * 100,
    heavyPeriod,
    heavyLonger: (heavyPeriod / period - 1) * 100,
  };
}

const DECIMALS: Record<keyof ReturnType<typeof workedExampleNumbers>, number> = {
  omega: 3,
  period: 3,
  frequency: 3,
  maxSpeed: 3,
  energy: 4,
  critical: 2,
  gamma: 3,
  dampedOmega: 3,
  dampedPeriod: 3,
  dampedLonger: 2,
  left: 1,
  heavyPeriod: 3,
  heavyLonger: 1,
};

/** The `{{name}}` placeholders of the page. */
export function springTheoryValues(): Record<string, string> {
  const { massKg, stiffnessNPerM, amplitudeM, dampingKgPerS, springMassKg } = WORKED_EXAMPLE;
  return {
    mass: String(massKg),
    stiffness: String(stiffnessNPerM),
    amplitude: String(amplitudeM),
    damping: String(dampingKgPerS),
    springMass: String(springMassKg),
    ...Object.fromEntries(
      Object.entries(workedExampleNumbers()).map(([name, value]) => [
        name,
        formatNumber(value, DECIMALS[name as keyof typeof DECIMALS]),
      ]),
    ),
  };
}
