// Random numbers, instruments, hidden truth, trials and CSV.
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { toCsv } from "../src/lib/measurement/csv";
import {
  INSTRUMENTS,
  MYSTERY_G,
  MYSTERY_SPEED,
  roundTo,
  stopwatchReading,
} from "../src/lib/measurement/instruments";
import { mixSeed, mulberry32, standardNormal } from "../src/lib/measurement/prng";
import {
  addTrial,
  deleteTrial,
  EMPTY_SESSION,
  hiddenTruth,
  parseHeight,
  takeReading,
  trueFlight,
  type MeasureSetup,
  type Session,
} from "../src/lib/measurement/readings";

const setup: MeasureSetup = { seed: 12345, noise: true, mysteryG: false, task: "g" };
const draws = (seed: number, count: number) => {
  const random = mulberry32(seed);
  return Array.from({ length: count }, random);
};

describe("random numbers", () => {
  it("are reproducible from the seed, and differ between seeds", () => {
    expect(draws(1, 100)).toEqual(draws(1, 100));
    expect(draws(1, 100)).not.toEqual(draws(2, 100));
    expect(draws(42, 5)).toMatchSnapshot();
  });

  it("are uniform on [0, 1)", () => {
    const values = draws(7, 100_000);
    expect(values.every((v) => v >= 0 && v < 1)).toBe(true);
    expect(values.reduce((a, b) => a + b, 0) / values.length).toBeCloseTo(0.5, 2);
  });

  it("mixes nearby keys into unrelated seeds", () => {
    const seeds = new Set<number>();
    for (let a = 0; a < 30; a++) {
      for (let b = 0; b < 30; b++) seeds.add(mixSeed(a, b));
    }
    expect(seeds.size).toBe(900);
    expect(mixSeed(1, 2)).not.toBe(mixSeed(2, 1));
  });

  it("Box-Muller gives mean 0, standard deviation 1 and the normal share within 1 sigma", () => {
    const random = mulberry32(3);
    const values = Array.from({ length: 200_000 }, () => standardNormal(random));
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((a, v) => a + (v - mean) ** 2, 0) / values.length;
    expect(mean).toBeCloseTo(0, 2);
    expect(Math.sqrt(variance)).toBeCloseTo(1, 2);
    expect(values.filter((v) => Math.abs(v) < 1).length / values.length).toBeCloseTo(0.6827, 2);
    // The largest uniform value must not give an infinite result.
    expect(Number.isFinite(standardNormal(() => 1 - 2 ** -32))).toBe(true);
  });

  it("never uses Math.random anywhere in the measurement code", () => {
    for (const file of readdirSync("src/lib/measurement")) {
      const code = readFileSync(`src/lib/measurement/${file}`, "utf8").replace(/\/\/.*$/gm, "");
      expect(code, file).not.toContain("Math.random");
    }
  });
});

describe("instruments", () => {
  it("rounds to the resolution without floating-point residue", () => {
    expect(roundTo(1.23456, 0.01)).toBe(1.23);
    expect(roundTo(0.1 + 0.2, 0.01)).toBe(0.3);
    expect(roundTo(12.37, 0.1)).toBe(12.4);
    expect(roundTo(1.23456, 0)).toBe(1.23456);
  });

  it("without noise reads the true value rounded to the resolution", () => {
    expect(stopwatchReading(1.0096, false, mulberry32(1), INSTRUMENTS.stopwatch)).toBe(1.01);
  });

  it("uses a stopwatch error of 0.2 s by default", () => {
    expect(INSTRUMENTS).toEqual({
      stopwatch: { sigmaS: 0.2, resolutionS: 0.01 },
      tape: { resolutionM: 0.01 },
    });
  });
});

describe("hidden truth", () => {
  it("is 9.81 m/s² unless mystery g is on", () => {
    expect(hiddenTruth(setup).gravityMps2).toBe(9.81);
  });

  it("has a hidden launch speed in both tasks, so a range cannot be turned into a time", () => {
    const speeds = Array.from({ length: 200 }, (_, seed) => {
      const g = hiddenTruth({ ...setup, seed });
      expect(hiddenTruth({ ...setup, seed, task: "speed" }).speedMps).toBe(g.speedMps);
      return g.speedMps;
    });
    expect(new Set(speeds).size).toBeGreaterThan(80);
  });

  it("draws mystery g and mystery speed from the seed, within their ranges", () => {
    const gs = new Set<number>();
    for (let seed = 0; seed < 500; seed++) {
      const { gravityMps2, speedMps } = hiddenTruth({
        ...setup,
        seed,
        mysteryG: true,
        task: "speed",
      });
      expect(gravityMps2).toBeGreaterThanOrEqual(MYSTERY_G.min);
      expect(gravityMps2).toBeLessThanOrEqual(MYSTERY_G.max);
      expect(speedMps).toBeGreaterThanOrEqual(MYSTERY_SPEED.min);
      expect(speedMps).toBeLessThanOrEqual(MYSTERY_SPEED.max);
      gs.add(gravityMps2);
    }
    expect(gs.size).toBeGreaterThan(200);
  });

  it("does not depend on the noise setting", () => {
    const mystery = { ...setup, mysteryG: true };
    expect(hiddenTruth({ ...mystery, noise: false })).toEqual(hiddenTruth(mystery));
  });

  it("gives the flight of a horizontal launch", () => {
    const { timeS, rangeM } = trueFlight(setup, 20);
    expect(timeS).toBeCloseTo(Math.sqrt(40 / 9.81), 12);
    expect(rangeM).toBeCloseTo(hiddenTruth(setup).speedMps * timeS, 12);
  });

  it.each([
    ["20", 20],
    ["12.345", 12.35],
    [5, 5],
    [100, 100],
  ])("accepts the height %j as %s m", (input, heightM) => {
    expect(parseHeight(input)).toBe(heightM);
  });

  it.each(["", " ", "abc", "4.99", "100.01", "-5", "Infinity"])("rejects the height %j", (bad) => {
    expect(parseHeight(bad)).toBeUndefined();
  });
});

describe("readings and trials", () => {
  const take = (session: Session, ...heights: number[]) =>
    heights.reduce((s, h) => addTrial(s, setup, h), session);
  const times = (session: Session, heightM: number) =>
    session.trials.filter((t) => t.heightM === heightM).map((t) => t.timeS);

  it("are deterministic for a seed", () => {
    expect(takeReading(setup, 20, 0)).toEqual(takeReading({ ...setup }, 20, 0));
    expect(take(EMPTY_SESSION, 10, 20, 30)).toEqual(take(EMPTY_SESSION, 10, 20, 30));
    expect(take(EMPTY_SESSION, 5, 10, 20, 40).trials).toMatchSnapshot();
  });

  it("differ between seeds, heights and attempts", () => {
    const series = (seed: number, heightM: number) =>
      Array.from({ length: 20 }, (_, attempt) =>
        takeReading({ ...setup, seed }, heightM, attempt),
      ).map((r) => r.timeS);
    expect(series(1, 20)).not.toEqual(series(2, 20));
    expect(new Set(series(1, 20)).size).toBeGreaterThan(10);
  });

  it("do not depend on the order the heights are taken in", () => {
    const one = take(EMPTY_SESSION, 10, 20, 10, 20);
    const other = take(EMPTY_SESSION, 20, 20, 10, 10);
    expect(times(one, 10)).toEqual(times(other, 10));
    expect(times(one, 20)).toEqual(times(other, 20));
  });

  it("cannot be re-rolled by deleting, and Clear all restarts the sequence", () => {
    const first = take(EMPTY_SESSION, 20);
    const again = addTrial(deleteTrial(first, 1), setup, 20);
    expect(again.trials).toHaveLength(1);
    expect(again.trials[0]?.number).toBe(2);
    expect(times(again, 20)).toEqual([takeReading(setup, 20, 1).timeS]);
    expect(take(EMPTY_SESSION, 20)).toEqual(first);
  });

  it("without noise gives the exact values rounded to the resolution", () => {
    const quiet = { ...setup, noise: false };
    const { rangeM } = trueFlight(quiet, 20);
    expect(takeReading(quiet, 20, 0)).toEqual({
      heightM: 20,
      timeS: 2.02,
      rangeM: Number(rangeM.toFixed(2)),
    });
    expect(takeReading(quiet, 20, 7)).toEqual(takeReading(quiet, 20, 0));
  });
});

describe("CSV", () => {
  const trials = [
    { number: 1, heightM: 5, timeS: 1.02, rangeM: 10.1 },
    { number: 3, heightM: 12.5, timeS: 1.7, rangeM: 15.96 },
  ];

  it("writes the exact expected text", () => {
    expect(toCsv(setup, trials)).toBe(
      [
        "# PhysicsLab measurement data",
        "# task: find g",
        "# seed: 12345",
        "# stopwatch noise: on (sigma 0.2 s, resolution 0.01 s)",
        "# tape resolution: 0.01 m",
        "# mystery g: off",
        "trial,launch height h (m),time t (s),time squared t^2 (s^2),range R (m)",
        "1,5.00,1.02,1.0404,10.10",
        "3,12.50,1.70,2.8900,15.96",
        "",
      ].join("\n"),
    );
  });

  it("records noise off, mystery g and the task", () => {
    const text = toCsv({ seed: 7, noise: false, mysteryG: true, task: "speed" }, []);
    expect(text).toContain("# task: find the launch speed\n# seed: 7\n");
    expect(text).toContain("# stopwatch noise: off (resolution 0.01 s)\n");
    expect(text).toContain("# mystery g: on\n");
  });

  it("matches a fixed seed's readings exactly", () => {
    const mystery: MeasureSetup = { seed: 99, noise: true, mysteryG: true, task: "speed" };
    const session = [10, 20, 30].reduce((s, h) => addTrial(s, mystery, h), EMPTY_SESSION);
    expect(toCsv(mystery, session.trials)).toMatchSnapshot();
  });

  it("holds only settings and readings, never the hidden values", () => {
    // Everything but the rows is the same whatever the hidden g and speed are.
    const comments = (seed: number) =>
      toCsv({ seed, noise: true, mysteryG: true, task: "speed" }, [])
        .replace(`# seed: ${seed}`, "# seed")
        .trim();
    expect(hiddenTruth({ ...setup, seed: 1, mysteryG: true, task: "speed" })).not.toEqual(
      hiddenTruth({ ...setup, seed: 2, mysteryG: true, task: "speed" }),
    );
    expect(comments(1)).toBe(comments(2));
  });
});
