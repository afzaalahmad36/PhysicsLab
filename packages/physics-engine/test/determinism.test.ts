// PLAN §10 "Determinism": same parameters and solver give a byte-identical trace.
import { describe, expect, it } from "vitest";
import { projectileModel, simulate, type SolverId, type Trace } from "../src";
import { DEFAULT_PARAMS } from "./helpers";

const SOLVERS: SolverId[] = ["analytical", "euler", "semiImplicitEuler", "rk4"];

function bytes(trace: Trace): Uint8Array[] {
  return [trace.t, ...Object.values(trace.channels)].map((a) => new Uint8Array(a.buffer));
}

/** FNV-1a hash of every byte in the trace, so the snapshot stays small. */
function fingerprint(trace: Trace): string {
  let hash = 0x811c9dc5;
  for (const array of bytes(trace)) {
    for (const byte of array) {
      hash = Math.imul(hash ^ byte, 0x01000193) >>> 0;
    }
  }
  return `${trace.t.length} samples, ${hash.toString(16).padStart(8, "0")}`;
}

describe.each(SOLVERS)("determinism (%s)", (solver) => {
  const run = () => simulate(projectileModel, DEFAULT_PARAMS, { solver, dt: 0.01, tMax: 60 });

  it("two runs are byte-identical", () => {
    const first = run();
    const second = run();
    expect(bytes(second)).toEqual(bytes(first));
    expect(second.events).toEqual(first.events);
  });

  it("matches the recorded fingerprint", () => {
    expect(fingerprint(run())).toMatchSnapshot();
  });
});
