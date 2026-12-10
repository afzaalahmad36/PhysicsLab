// The spring-mass "find k" adapter: hidden values, readings, fit, CSV, URL and the formulas.
import { springMassPeriodS } from "@physicslab/physics-engine";
import { describe, expect, it } from "vitest";
import { fitLine, type LineFit } from "../src/lib/measurement/fit";
import { INSTRUMENTS } from "../src/lib/measurement/instruments";
import { toCsv } from "../src/lib/measurement/spring-mass-csv";
import { pointsFor, stiffnessFromFit } from "../src/lib/measurement/spring-mass-points";
import {
  addTrial,
  deleteTrial,
  EMPTY_SESSION,
  hiddenTruth,
  parseMass,
  periodOf,
  takeReading,
  type MeasureSetup,
} from "../src/lib/measurement/spring-mass-readings";
import { parseMeasureUrl, serializeMeasureUrl } from "../src/lib/measurement/spring-mass-url";

const setup = (changes: Partial<MeasureSetup> = {}): MeasureSetup => ({
  seed: 7,
  noise: true,
  springMass: true,
  amplitudeM: 0.1,
  oscillations: 10,
  ...changes,
});
/** Eight masses spread over the balance's range. */
const MASSES = [0.1, 0.8, 1.5, 2.2, 2.9, 3.6, 4.3, 5];
const UNROUNDED = { stopwatch: { sigmaS: 0.2, resolutionS: 0 }, tape: INSTRUMENTS.tape };

function fit(s: MeasureSetup, instruments = INSTRUMENTS): LineFit {
  const { x, y } = pointsFor(MASSES.map((mass) => takeReading(s, mass, 0, instruments)));
  const result = fitLine(x, y);
  if (!result.ok) throw new Error(result.problem);
  return result;
}

const kOf = (line: LineFit) => stiffnessFromFit(line)?.value ?? Number.NaN;

/** One seed for every possible k. */
const EVERY_K = (() => {
  const found = new Map<number, number>();
  for (let seed = 1; found.size < 301; seed++) {
    const k = hiddenTruth(setup({ seed })).stiffnessNPerM;
    if (!found.has(k)) found.set(k, seed);
  }
  return [...found.values()];
})();

describe("hidden values", () => {
  it("k is reproducible, on the 0.1 grid, from 10 to 40", () => {
    const values = Array.from({ length: 500 }, (_, seed) => hiddenTruth(setup({ seed })).stiffnessNPerM);
    expect(values.every((k) => k >= 10 && k <= 40 && Number(k.toFixed(1)) === k)).toBe(true);
    expect(new Set(values).size).toBeGreaterThan(200);
    expect(hiddenTruth(setup({ seed: 3 }))).toEqual(hiddenTruth(setup({ seed: 3 })));
  });

  it("the spring mass is 0.05 kg when on and does not change k", () => {
    expect(hiddenTruth(setup()).springMassKg).toBe(0.05);
    expect(hiddenTruth(setup({ springMass: false }))).toEqual({
      stiffnessNPerM: hiddenTruth(setup()).stiffnessNPerM,
      springMassKg: 0,
    });
  });
});

describe("readings", () => {
  it("accepts masses on the balance only", () => {
    expect(parseMass("1.2345")).toBe(1.235);
    expect(parseMass("0.1")).toBe(0.1);
    expect(parseMass("5")).toBe(5);
    for (const bad of ["", "abc", "0.09", "5.01", "-1", Number.NaN]) {
      expect(parseMass(bad)).toBeUndefined();
    }
  });

  it("noise off: the total is N periods of m + m_s/3, rounded to 0.01 s", () => {
    for (const springMass of [false, true]) {
      for (const oscillations of [1, 10, 20]) {
        const s = setup({ noise: false, springMass, oscillations });
        const reading = takeReading(s, 1.5, 0);
        const { stiffnessNPerM } = hiddenTruth(s);
        const period = springMassPeriodS(1.5 + (springMass ? 0.05 / 3 : 0), stiffnessNPerM);
        expect(reading.totalTimeS).toBe(Number((oscillations * period).toFixed(2)));
        expect(periodOf(reading)).toBe(reading.totalTimeS / oscillations);
      }
    }
  });

  it("the same seed gives the same readings; seed, attempt, mass, amplitude and N change them", () => {
    const error = (changes: Partial<MeasureSetup> = {}, mass = 1, attempt = 0) => {
      const s = setup(changes);
      return (
        takeReading(s, mass, attempt).totalTimeS -
        takeReading({ ...s, noise: false }, mass, attempt).totalTimeS
      );
    };
    expect(error()).toBe(error());
    for (const other of [
      error({ seed: 8 }),
      error({}, 1, 1),
      error({}, 1.001),
      error({ amplitudeM: 0.11 }),
      error({ oscillations: 11 }),
    ]) {
      expect(Math.abs(other - error())).toBeGreaterThan(1e-3);
    }
  });

  it("applies the reaction error once, whatever N is", () => {
    for (const oscillations of [1, 20]) {
      const errors = Array.from({ length: 4000 }, (_, seed) => {
        const s = setup({ seed, oscillations });
        return (
          takeReading(s, 1, 0, UNROUNDED).totalTimeS -
          takeReading({ ...s, noise: false }, 1, 0, UNROUNDED).totalTimeS
        );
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

  it("k = 4π² / slope with Δk = k Δs / s (hand example)", () => {
    const k = stiffnessFromFit(line(1.9739, 0.0197));
    expect(k?.value).toBeCloseTo(20, 3);
    expect(k?.uncertainty).toBeCloseTo(0.1996, 3);
    expect(stiffnessFromFit(line(0, 1))).toBeNull();
    expect(stiffnessFromFit(line(-1, 1))).toBeNull();
  });

  it("plots T² against m", () => {
    const { x, y } = pointsFor([{ massKg: 2, amplitudeM: 0.1, oscillations: 10, totalTimeS: 28.4 }]);
    expect(x).toEqual([2]);
    expect(y[0]).toBeCloseTo(2.84 ** 2, 12);
  });

  it("unrounded, noise off: exact k; the spring mass leaves the slope and gives the intercept", () => {
    for (const seed of EVERY_K) {
      const without = fit(setup({ seed, noise: false, springMass: false }), UNROUNDED);
      const withMass = fit(setup({ seed, noise: false }), UNROUNDED);
      const k = hiddenTruth(setup({ seed })).stiffnessNPerM;
      expect(Math.abs(kOf(without) / k - 1)).toBeLessThan(1e-12);
      expect(Math.abs(withMass.slope / without.slope - 1)).toBeLessThan(1e-12);
      expect(Math.abs(without.intercept)).toBeLessThan(1e-12);
      expect(withMass.intercept).toBeCloseTo((4 * Math.PI ** 2 * 0.05) / (3 * k), 12);
    }
  });

  // The stopwatch rounds to 0.01 s even with noise off. Measured over all 301 values of k.
  it.each([false, true])("rounded, noise off (spring mass %s): fitted k", (springMass) => {
    const errors = EVERY_K.map((seed) => {
      const s = setup({ seed, noise: false, springMass });
      return kOf(fit(s)) / hiddenTruth(s).stiffnessNPerM - 1;
    });
    const worst = Math.max(...errors.map(Math.abs));
    console.log(
      `k error, noise off, spring mass ${springMass}: ${(100 * Math.min(...errors)).toFixed(4)}% ` +
        `to ${(100 * Math.max(...errors)).toFixed(4)}%`,
    );
    expect(worst).toBeLessThan(0.0005);
  });

  it("the amplitude does not change the fitted k", () => {
    for (const seed of [1, 7, 99]) {
      const values = [0.02, 0.1, 0.5].map((amplitudeM) =>
        kOf(fit(setup({ seed, noise: false, amplitudeM }))),
      );
      expect(new Set(values).size).toBe(1);
    }
  });
});

describe("CSV", () => {
  it("has settings as comments, units in the header and dot decimals", () => {
    const s = setup({ noise: false, springMass: false });
    const trials = addTrial(addTrial(EMPTY_SESSION, s, 1), { ...s, amplitudeM: 0.3 }, 1).trials;
    const first = trials[0] ?? { massKg: 0, amplitudeM: 0, oscillations: 1, totalTimeS: 0 };
    const total = first.totalTimeS.toFixed(2);
    const period = periodOf(first).toFixed(4);
    const squared = (periodOf(first) ** 2).toFixed(4);
    expect(toCsv(s, trials)).toBe(
      [
        "# PhysicsLab measurement data",
        "# Spring and mass: find k from T squared against m",
        "# Random seed: 7",
        "# Stopwatch: timing error off; rounded to 0.01 s",
        "# Balance: rounded to 0.001 kg",
        "# Spring has mass: no",
        "trial,mass (kg),amplitude (m),oscillations,total time (s),period (s),period squared (s^2)",
        `1,1.000,0.10,10,${total},${period},${squared}`,
        `2,1.000,0.30,10,${total},${period},${squared}`,
        "",
      ].join("\n"),
    );
  });

  it("is the same for the same seed, and never holds k or the spring mass", () => {
    const s = setup({ seed: 2024 });
    const trials = [0.2, 0.9, 2.7].reduce((session, m) => addTrial(session, s, m), EMPTY_SESSION).trials;
    const text = toCsv(s, trials);
    expect(text).toMatchSnapshot();
    expect(text).not.toContain(hiddenTruth(s).stiffnessNPerM.toFixed(1));
    expect(text).not.toContain("0.05");
  });
});

describe("URL", () => {
  it("round-trips", () => {
    for (const noise of [true, false]) {
      for (const springMass of [true, false]) {
        const s = setup({ seed: 4294967295, noise, springMass, amplitudeM: 0.5, oscillations: 20 });
        expect(parseMeasureUrl(serializeMeasureUrl(s))).toEqual(s);
      }
    }
  });

  it("uses the presets for a bare link, clamps numbers and ignores junk", () => {
    const preset = { seed: undefined, noise: true, springMass: true, amplitudeM: 0.1, oscillations: 10 };
    expect(parseMeasureUrl("")).toEqual(preset);
    expect(parseMeasureUrl("?seed=-1&noise=x&spring=2&amplitude=abc&n=1e9")).toEqual(preset);
    expect(parseMeasureUrl("?amplitude=9&n=0")).toMatchObject({ amplitudeM: 0.5, oscillations: 1 });
    expect(parseMeasureUrl("?amplitude=0&n=99")).toMatchObject({ amplitudeM: 0.02, oscillations: 20 });
  });

  it("carries nothing that reveals k or the spring mass", () => {
    const query = new URLSearchParams(serializeMeasureUrl(setup()));
    expect([...query.keys()].sort()).toEqual(
      ["amplitude", "mode", "n", "noise", "seed", "spring", "v"].sort(),
    );
  });
});
