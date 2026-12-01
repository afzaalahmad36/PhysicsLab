import {
  pendulumExactPeriodS,
  pendulumModel,
  simulate,
  type PendulumParams,
  type Trace,
} from "../src";
import { channel, DEG } from "./helpers";

export const PENDULUM: PendulumParams = {
  lengthM: 1,
  gravityMps2: 9.81,
  amplitudeRad: 30 * DEG,
};

export const at = (degrees: number, extra: Partial<PendulumParams> = {}): PendulumParams => ({
  ...PENDULUM,
  amplitudeRad: degrees * DEG,
  ...extra,
});

/** Times of the upward zero crossings; successive differences are the simulated periods. */
export const crossingTimes = (trace: Trace): number[] =>
  trace.events.filter((e) => e.type === "zeroCrossing").map((e) => e.t);

/** Largest |small-angle − RK4| angle over `periods`, as a fraction of the amplitude. */
export function maxAngleGap(params: PendulumParams, periods: number): number {
  const tMax = periods * pendulumExactPeriodS(params.lengthM, params.gravityMps2, params.amplitudeRad);
  const run = (solver: "analytical" | "rk4") =>
    channel(simulate(pendulumModel, params, { solver, dt: 1e-3, tMax }), "thetaRad");
  const small = run("analytical");
  const numerical = run("rk4");
  let gap = 0;
  for (let i = 0; i < small.length; i++) {
    gap = Math.max(gap, Math.abs((small[i] as number) - (numerical[i] as number)));
  }
  return gap / params.amplitudeRad;
}
