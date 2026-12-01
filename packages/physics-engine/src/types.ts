export type SolverId = "analytical" | "euler" | "semiImplicitEuler" | "rk4";

/** A simulation state is a flat record of numbers, so solvers can do arithmetic on it. */
export type StateShape<S> = Record<keyof S, number>;

export interface SimEvent {
  type: string;
  /** Time of the event, seconds. */
  t: number;
  state: Readonly<Record<string, number>>;
}

/** A named zero-crossing. */
export interface EventFn<S> {
  type: string;
  value(state: S): number;
  /** "falling": positive to negative. "rising": negative to positive. */
  direction: "falling" | "rising";
  /**
   * Default true: the run ends at the first terminal event. A non-terminal event is only recorded
   * in `Trace.events`: it adds no sample and does not change the time grid or the states. It fires
   * only when the previous sample is strictly on the starting side.
   */
  terminal?: boolean;
  /**
   * Cleans rounding residue from the located state, e.g. sets the crossing variable to exactly
   * zero. Must not change anything else.
   */
  snap?(state: S): S;
}

export interface Trace {
  /** Sample times, seconds. */
  t: Float64Array;
  /** One array per state variable and invariant, each as long as `t`. */
  channels: Record<string, Float64Array>;
  events: SimEvent[];
}

export interface Model<P, S extends StateShape<S>> {
  id: string;
  /** State variables that are velocities (used by semi-implicit Euler). */
  velocityKeys: readonly (keyof S)[];
  initialState(p: P): S;
  /** Time derivative of each state variable. */
  derivative(s: S, p: P, t: number): S;
  /** Closed-form solution, when one exists. */
  analytical?(p: P, t: number): S;
  events?: EventFn<S>[];
  invariants?: Record<string, (s: S, p: P) => number>;
}

export interface SimulateOptions {
  solver: SolverId;
  /** Time step, seconds. */
  dt: number;
  /** Latest time to simulate to, seconds. */
  tMax: number;
}
