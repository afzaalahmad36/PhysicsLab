import { steppers } from "./solvers";
import type { EventFn, Model, SimEvent, SimulateOptions, StateShape, Trace } from "./types";

const MAX_STEPS = 10_000_000;
const BISECTION_ITERATIONS = 64;

/** State reached `h` seconds after state `s` at time `t`. */
type Advance<S> = (s: S, t: number, h: number) => S;

function createAdvance<P, S extends StateShape<S>>(
  model: Model<P, S>,
  params: P,
  solver: SimulateOptions["solver"],
): Advance<S> {
  if (solver === "analytical") {
    const analytical = model.analytical?.bind(model);
    if (!analytical) {
      throw new Error(`Model "${model.id}" has no analytical solution`);
    }
    return (_s, t, h) => analytical(params, t + h);
  }
  const step = steppers[solver];
  const derivative = (s: S, t: number): S => model.derivative(s, params, t);
  return (s, t, h) => step(derivative, s, t, h, model.velocityKeys);
}

function hasCrossed<S>(event: EventFn<S>, before: S, after: S): boolean {
  const sign = event.direction === "falling" ? 1 : -1;
  const g0 = sign * event.value(before);
  const g1 = sign * event.value(after);
  // A run goes on past a non-terminal event, so starting on zero must not fire it: that would
  // count the release from rest, and count a sample exactly on zero twice.
  if (event.terminal === false) return g0 > 0 && g1 <= 0;
  // Includes starting on zero without moving back to the positive side: explicit Euler holds
  // y = 0 for a whole step after a horizontal launch from the ground.
  return g0 >= 0 && g1 <= 0;
}

/**
 * Time within [0, h] at which the event fires, found by bisection on a re-integrated sub-step
 * (PLAN §6.3).
 */
function locate<S>(
  event: EventFn<S>,
  advance: Advance<S>,
  s: S,
  t: number,
  h: number,
): number {
  const sign = event.direction === "falling" ? 1 : -1;
  let lo = 0;
  let hi = h;
  for (let i = 0; i < BISECTION_ITERATIONS; i++) {
    const mid = lo + (hi - lo) / 2;
    if (mid <= lo || mid >= hi) break;
    if (sign * event.value(advance(s, t, mid)) > 0) lo = mid;
    else hi = mid;
  }
  // Never found a point before the crossing while starting on zero: it fires immediately.
  return lo === 0 && sign * event.value(s) === 0 ? 0 : hi;
}

/**
 * Computes a whole run up front (ADR-003). The trace ends exactly at the first terminal event, or
 * at `tMax` if none fires. Non-terminal events are listed in `events`, in time order.
 */
export function simulate<P, S extends StateShape<S>>(
  model: Model<P, S>,
  params: P,
  opts: SimulateOptions,
): Trace {
  const { solver, dt, tMax } = opts;
  if (!(Number.isFinite(dt) && dt > 0)) throw new RangeError("dt must be a positive number");
  if (!(Number.isFinite(tMax) && tMax >= 0)) throw new RangeError("tMax must be zero or more");
  // The tolerance stops rounding in tMax / dt from adding a near-empty last step.
  const steps = Math.ceil(tMax / dt - 1e-9);
  if (steps > MAX_STEPS) throw new RangeError("tMax / dt is too large");

  const advance = createAdvance(model, params, solver);
  let state = solver === "analytical" ? advance(model.initialState(params), 0, 0) : model.initialState(params);
  let time = 0;

  const times: number[] = [];
  const stateKeys = Object.keys(state) as (keyof S & string)[];
  const invariants = Object.entries(model.invariants ?? {});
  const columns = new Map<string, number[]>();
  for (const key of stateKeys) columns.set(key, []);
  for (const [name] of invariants) columns.set(name, []);

  const record = (t: number, s: S): void => {
    times.push(t);
    for (const key of stateKeys) columns.get(key)?.push(s[key]);
    for (const [name, invariant] of invariants) columns.get(name)?.push(invariant(s, params));
  };

  record(time, state);
  const events: SimEvent[] = [];

  let ended = false;
  for (let i = 1; i <= steps && !ended; i++) {
    // Multiply rather than accumulate, so rounding errors in time do not build up.
    const nextTime = i === steps ? tMax : i * dt;
    const h = nextTime - time;
    const next = advance(state, time, h);

    const fired: { event: EventFn<S>; tau: number }[] = [];
    for (const event of model.events ?? []) {
      if (!hasCrossed(event, state, next)) continue;
      fired.push({ event, tau: locate(event, advance, state, time, h) });
    }
    // Stable, so events at the same time keep the model's order.
    fired.sort((a, b) => a.tau - b.tau);

    for (const { event, tau } of fired) {
      const located = tau === 0 ? state : advance(state, time, tau);
      const eventState = event.snap?.(located) ?? located;
      const eventTime = time + tau;
      events.push({ type: event.type, t: eventTime, state: { ...eventState } });
      if (event.terminal === false) continue;
      // An event at (or within rounding of) the last sample replaces it.
      if (eventTime <= time) {
        times.pop();
        for (const column of columns.values()) column.pop();
      }
      record(eventTime, eventState);
      ended = true;
      break;
    }

    if (!ended) {
      record(nextTime, next);
      state = next;
      time = nextTime;
    }
  }

  const channels: Record<string, Float64Array> = {};
  for (const [name, values] of columns) channels[name] = Float64Array.from(values);
  return { t: Float64Array.from(times), channels, events };
}
