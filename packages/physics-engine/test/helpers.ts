import type { Model, ProjectileParams, Trace } from "../src";

export const DEG = Math.PI / 180;

export const DEFAULT_PARAMS: ProjectileParams = {
  speedMps: 25,
  angleRad: 45 * DEG,
  gravityMps2: 9.81,
  heightM: 0,
};

export function channel(trace: Trace, name: string): Float64Array {
  const values = trace.channels[name];
  if (!values) throw new Error(`Missing channel ${name}`);
  return values;
}

export function last(values: Float64Array): number {
  const value = values[values.length - 1];
  if (value === undefined) throw new Error("Empty array");
  return value;
}

export function landing(trace: Trace): { timeS: number; rangeM: number } {
  const event = trace.events[0];
  const xM = event?.state.xM;
  if (!event || event.type !== "landed" || xM === undefined) throw new Error("Did not land");
  return { timeS: event.t, rangeM: xM };
}

/**
 * Test-only problem with a known solution: x'' = -x, x(0) = 1, v(0) = 0, so x = cos t.
 * RK4 integrates the projectile exactly, so its order cannot be measured there.
 */
export interface OscillatorState {
  x: number;
  v: number;
}

export const oscillator: Model<null, OscillatorState> = {
  id: "test-oscillator",
  velocityKeys: ["v"],
  initialState: () => ({ x: 1, v: 0 }),
  derivative: (s) => ({ x: s.v, v: -s.x }),
  invariants: { energy: (s) => (s.x * s.x + s.v * s.v) / 2 },
};
