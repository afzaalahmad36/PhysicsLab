// The pendulum "find g" adapter: hidden values, readings, CSV, URL and the formulas.
import { pendulumExactPeriodS } from "@physicslab/physics-engine";
import { describe, expect, it } from "vitest";
import { fitLine, type LineFit } from "../src/lib/measurement/fit";
import { INSTRUMENTS } from "../src/lib/measurement/instruments";
import { toCsv } from "../src/lib/measurement/pendulum-csv";
import { gravityFromFit, pointsFor } from "../src/lib/measurement/pendulum-points";
import {
  addTrial,
  deleteTrial,
  EMPTY_SESSION,
  hiddenTruth,
  parseLength,
  periodOf,
  takeReading,
  type MeasureSetup,
} from "../src/lib/measurement/pendulum-readings";
import { parseMeasureUrl, serializeMeasureUrl } from "../src/lib/measurement/pendulum-url";
import * as projectile from "../src/lib/measurement/readings";

const setup = (changes: Partial<MeasureSetup> = {}): MeasureSetup => ({
  seed: 7,
  noise: true,
  mysteryG: true,
  amplitudeDeg: 5,
  oscillations: 10,
  ...changes,
});
const exact = (lengthM: number, gravityMps2: number, degrees = 5) =>
  pendulumExactPeriodS(lengthM, gravityMps2, (degrees * Math.PI) / 180);

describe("hidden gravity", () => {
  it("is reproducible, on the 0.01 grid and within 8 to 12", () => {
    const values = Array.from({ length: 500 }, (_, seed) => hiddenTruth(setup({ seed })).gravityMps2);
    expect(values.every((g) => g >= 8 && g <= 12 && Number(g.toFixed(2)) === g)).toBe(true);
    expect(new Set(values).size).toBeGreaterThan(250);
    expect(hiddenTruth(setup({ seed: 3 }))).toEqual(hiddenTruth(setup({ seed: 3 })));
    expect(hiddenTruth(setup({ mysteryG: false })).gravityMps2).toBe(9.81);
  });

  it("is not the projectile lab's g for the same seed", () => {
    const same = Array.from({ length: 200 }, (_, seed) => {
      const other = projectile.hiddenTruth({ seed, noise: true, mysteryG: true, task: "g" });
      return hiddenTruth(setup({ seed })).gravityMps2 === other.gravityMps2 ? 1 : 0;
    }).reduce<number>((a, b) => a + b, 0);
    expect(same).toBeLessThan(10);
  });
});

describe("readings", () => {
  it("accepts lengths on the ruler only", () => {
    expect(parseLength("1.2345")).toBe(1.235);
    expect(parseLength("0.1")).toBe(0.1);
    expect(parseLength("3")).toBe(3);
    for (const bad of ["", "  ", "abc", "0.09", "3.01", "-1", Number.NaN]) {
      expect(parseLength(bad)).toBeUndefined();
    }
  });

  it("noise off: the total is N exact periods, rounded to 0.01 s", () => {
    for (const amplitudeDeg of [5, 60]) {
      for (const oscillations of [1, 10, 20]) {
        const s = setup({ noise: false, amplitudeDeg, oscillations });
        const reading = takeReading(s, 1.5, 0);
        const total = oscillations * exact(1.5, hiddenTruth(s).gravityMps2, amplitudeDeg);
        expect(reading.totalTimeS).toBe(Number(total.toFixed(2)));
        expect(periodOf(reading)).toBe(reading.totalTimeS / oscillations);
      }
    }
  });

  it("is reproducible, and differs by seed, attempt, length, amplitude and N", () => {
    const total = (changes: Partial<MeasureSetup> = {}, length = 1, attempt = 0) => {
      const s = setup({ mysteryG: false, ...changes });
      // The error alone.
      return takeReading(s, length, attempt).totalTimeS - s.oscillations * exact(length, 9.81, s.amplitudeDeg);
    };
    expect(total()).toBe(total());
    for (const other of [
      total({ seed: 8 }),
      total({}, 1, 1),
      total({}, 1.001),
      total({ amplitudeDeg: 6 }),
      total({ oscillations: 11 }),
    ]) {
      expect(Math.abs(other - total())).toBeGreaterThan(1e-3);
    }
  });

  it("applies the reaction error once, whatever N is", () => {
    const raw = { stopwatch: { sigmaS: 0.2, resolutionS: 0 }, tape: INSTRUMENTS.tape };
    for (const oscillations of [1, 20]) {
      const errors = Array.from({ length: 4000 }, (_, seed) => {
        const s = setup({ seed, mysteryG: false, oscillations });
        return takeReading(s, 1, 0, raw).totalTimeS - oscillations * exact(1, 9.81);
      });
      const mean = errors.reduce((a, b) => a + b, 0) / errors.length;
      const sd = Math.sqrt(errors.reduce((a, e) => a + (e - mean) ** 2, 0) / (errors.length - 1));
      expect(Math.abs(mean)).toBeLessThan(0.013);
      expect(Math.abs(sd - 0.2)).toBeLessThan(0.01);
    }
  });

  it("does not depend on the order of the trials, and deleting does not re-roll", () => {
    const s = setup();
    const forward = addTrial(addTrial(EMPTY_SESSION, s, 0.5), s, 2);
    const backward = addTrial(addTrial(EMPTY_SESSION, s, 2), s, 0.5);
    expect(forward.trials[0]?.totalTimeS).toBe(backward.trials[1]?.totalTimeS);
    const again = addTrial(deleteTrial(forward, 1), s, 0.5);
    expect(again.trials.map((t) => t.number)).toEqual([2, 3]);
    expect(again.trials[1]?.totalTimeS).not.toBe(forward.trials[0]?.totalTimeS);
  });
});

describe("fit", () => {
  const line = (slope: number, slopeSe: number) => ({ ok: true, slope, slopeSe }) as LineFit;

  it("g = 4π² / slope with Δg = g Δm / m (hand example)", () => {
    const g = gravityFromFit(line(4.0264, 0.0403));
    expect(g?.value).toBeCloseTo(9.8049, 4);
    expect(g?.uncertainty).toBeCloseTo(0.0981, 4);
    expect(gravityFromFit(line(0, 1))).toBeNull();
    expect(gravityFromFit(line(-1, 1))).toBeNull();
  });

  it("plots T² against L", () => {
    const reading = { lengthM: 2, amplitudeDeg: 5, oscillations: 10, totalTimeS: 28.4 };
    const { x, y } = pointsFor([reading]);
    expect(x).toEqual([2]);
    expect(y[0]).toBeCloseTo(2.84 ** 2, 12);
  });

  it("recovers g R⁻² exactly from unrounded readings", () => {
    const raw = { stopwatch: { sigmaS: 0.2, resolutionS: 0 }, tape: INSTRUMENTS.tape };
    for (const amplitudeDeg of [5, 60]) {
      const s = setup({ noise: false, amplitudeDeg });
      const { x, y } = pointsFor([0.1, 1, 3].map((length) => takeReading(s, length, 0, raw)));
      const fit = fitLine(x, y);
      if (!fit.ok) throw new Error(fit.problem);
      const g = hiddenTruth(s).gravityMps2;
      const ratio = exact(1, g, amplitudeDeg) / (2 * Math.PI * Math.sqrt(1 / g));
      expect((gravityFromFit(fit)?.value ?? 0) / (g / ratio ** 2)).toBeCloseTo(1, 10);
      expect(Math.abs(fit.intercept)).toBeLessThan(1e-10);
    }
  });
});

describe("CSV", () => {
  it("has settings as comments, units in the header and dot decimals", () => {
    const s = setup({ noise: false, mysteryG: false });
    const trials = addTrial(addTrial(EMPTY_SESSION, s, 1), { ...s, amplitudeDeg: 60 }, 1).trials;
    expect(toCsv(s, trials)).toBe(
      [
        "# PhysicsLab measurement data",
        "# Pendulum: find g from T squared against L",
        "# Random seed: 7",
        "# Stopwatch: timing error off; rounded to 0.01 s",
        "# Ruler: rounded to 0.001 m",
        "# Mystery gravity: off",
        "trial,length (m),amplitude (degrees),oscillations,total time (s),period (s),period squared (s^2)",
        "1,1.000,5,10,20.07,2.0070,4.0280",
        "2,1.000,60,10,21.53,2.1530,4.6354",
        "",
      ].join("\n"),
    );
  });

  it("is the same for the same seed, and never holds the mystery g", () => {
    const s = setup({ seed: 2024 });
    const trials = [0.2, 0.9, 2.7].reduce((session, l) => addTrial(session, s, l), EMPTY_SESSION).trials;
    const text = toCsv(s, trials);
    expect(text).toMatchSnapshot();
    expect(text).not.toContain(hiddenTruth(s).gravityMps2.toFixed(2));
  });
});

describe("URL", () => {
  it("round-trips", () => {
    for (const noise of [true, false]) {
      for (const mysteryG of [true, false]) {
        const s = setup({ seed: 4294967295, noise, mysteryG, amplitudeDeg: 60, oscillations: 20 });
        expect(parseMeasureUrl(serializeMeasureUrl(s))).toEqual(s);
      }
    }
  });

  it("uses the presets for a bare link, clamps numbers and ignores junk", () => {
    const preset = { seed: undefined, noise: true, mysteryG: true, amplitudeDeg: 5, oscillations: 10 };
    expect(parseMeasureUrl("")).toEqual(preset);
    expect(parseMeasureUrl("?seed=-1&noise=x&mystery=2&amplitude=abc&n=1e9")).toEqual(preset);
    expect(parseMeasureUrl("?amplitude=90&n=0")).toMatchObject({ amplitudeDeg: 60, oscillations: 1 });
    expect(parseMeasureUrl("?amplitude=1&n=99")).toMatchObject({ amplitudeDeg: 5, oscillations: 20 });
  });

  it("carries nothing that reveals g", () => {
    const query = new URLSearchParams(serializeMeasureUrl(setup()));
    expect([...query.keys()].sort()).toEqual(
      ["amplitude", "mode", "mystery", "n", "noise", "seed", "v"].sort(),
    );
  });
});
