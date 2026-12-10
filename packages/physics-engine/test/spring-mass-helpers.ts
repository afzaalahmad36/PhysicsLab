import {
  simulate,
  springMassCriticalDampingKgPerS,
  springMassModel,
  type SolverId,
  type SpringMassParams,
  type Trace,
} from "../src";

export const SPRING: SpringMassParams = {
  massKg: 0.5,
  stiffnessNPerM: 20,
  dampingKgPerS: 0,
  amplitudeM: 0.2,
};

/** c_c of the default mass and spring. */
export const CRITICAL = springMassCriticalDampingKgPerS(SPRING.massKg, SPRING.stiffnessNPerM);

export const spring = (extra: Partial<SpringMassParams> = {}): SpringMassParams => ({
  ...SPRING,
  ...extra,
});

export const run = (
  params: SpringMassParams,
  solver: SolverId,
  dt: number,
  tMax: number,
): Trace => simulate(springMassModel, params, { solver, dt, tMax });

/** Times of the upward zero crossings; successive differences are the measured periods. */
export const crossingTimes = (trace: Trace): number[] =>
  trace.events.filter((e) => e.type === "zeroCrossing").map((e) => e.t);

/** Mean period over the first `periods` periods of a trace. */
export function measuredPeriodS(trace: Trace, periods: number): number {
  const times = crossingTimes(trace);
  const first = times[0];
  const end = times[periods];
  if (first === undefined || end === undefined) throw new Error("Too few zero crossings");
  return (end - first) / periods;
}

/** Largest |difference| between two equally long series. */
export const maxGap = (a: Float64Array, b: Float64Array): number =>
  a.reduce((max, v, i) => Math.max(max, Math.abs(v - (b[i] as number))), 0);
