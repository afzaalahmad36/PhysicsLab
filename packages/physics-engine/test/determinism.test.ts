// PLAN §10 "Determinism". Within one process, two runs must be byte-identical. Against the recorded
// snapshot, values are compared at 12 significant digits so that a different JavaScript engine or
// CPU may differ in the last bits.
import { describe, expect, it } from "vitest";
import { projectileModel, simulate, type SolverId, type Trace } from "../src";
import { DEFAULT_PARAMS } from "./helpers";

const SOLVERS: SolverId[] = ["analytical", "euler", "semiImplicitEuler", "rk4"];
const SIGNIFICANT_DIGITS = 12;

function bytes(trace: Trace): Uint8Array[] {
  return [trace.t, ...Object.values(trace.channels)].map((a) => new Uint8Array(a.buffer));
}

/** Rounds to 12 significant digits. Rounding residue below 1e-12 counts as zero. */
function round(value: number): number {
  return Math.abs(value) < 1e-12 ? 0 : Number(value.toPrecision(SIGNIFICANT_DIGITS));
}

/** Every 50th sample and the last one, which is enough to catch a numerical change. */
function summary(trace: Trace) {
  const indices = [...trace.t.keys()].filter((i) => i % 50 === 0 || i === trace.t.length - 1);
  const pick = (values: Float64Array) => indices.map((i) => round(values[i] ?? Number.NaN));
  return {
    sampleCount: trace.t.length,
    t: pick(trace.t),
    channels: Object.fromEntries(
      Object.entries(trace.channels).map(([name, values]) => [name, pick(values)]),
    ),
    events: trace.events.map((event) => ({ type: event.type, t: round(event.t) })),
  };
}

describe.each(SOLVERS)("determinism (%s)", (solver) => {
  const run = () => simulate(projectileModel, DEFAULT_PARAMS, { solver, dt: 0.01, tMax: 60 });

  it("two runs in the same process are byte-identical", () => {
    const first = run();
    const second = run();
    expect(bytes(second)).toEqual(bytes(first));
    expect(second.events).toEqual(first.events);
  });

  it("matches the recorded values at 12 significant digits", () => {
    expect(summary(run())).toMatchSnapshot();
  });
});
