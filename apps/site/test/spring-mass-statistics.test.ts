// What noise does to the fitted k. The figures are measured and printed; nothing is tuned. See
// docs/validation/measurement.md.
import { describe, expect, it } from "vitest";
import { impliedSpringMass } from "../src/experiments/spring-mass/measure/analysis";
import { fitLine, type LineFit } from "../src/lib/measurement/fit";
import { INSTRUMENTS, type Instruments } from "../src/lib/measurement/instruments";
import { pointsFor, stiffnessFromFit } from "../src/lib/measurement/spring-mass-points";
import { hiddenTruth, takeReading, type MeasureSetup } from "../src/lib/measurement/spring-mass-readings";

const SEEDS = 4000;
const MASSES = [0.1, 0.8, 1.5, 2.2, 2.9, 3.6, 4.3, 5];

const setup = (seed: number, springMass = true): MeasureSetup => ({
  seed,
  noise: true,
  springMass,
  amplitudeM: 0.1,
  oscillations: 10,
});

function fitSession(s: MeasureSetup, repeats: number, instruments = INSTRUMENTS): LineFit {
  const readings = MASSES.flatMap((mass) =>
    Array.from({ length: repeats }, (_, attempt) => takeReading(s, mass, attempt, instruments)),
  );
  const { x, y } = pointsFor(readings);
  const result = fitLine(x, y);
  if (!result.ok) throw new Error(result.problem);
  return result;
}

const trueSlope = (s: MeasureSetup) => (4 * Math.PI ** 2) / hiddenTruth(s).stiffnessNPerM;

/** P(|T| < 1) for Student's t with `df` degrees of freedom, by numerical integration. */
function withinOneT(df: number): number {
  // Substituting t = tan(angle) turns the infinite range into a finite one.
  const density = (angle: number) =>
    (1 + Math.tan(angle) ** 2 / df) ** (-(df + 1) / 2) / Math.cos(angle) ** 2;
  const integral = (to: number) => {
    const steps = 20_000;
    let total = 0;
    for (let i = 0; i < steps; i++) total += density(((i + 0.5) * to) / steps);
    return (total * to) / steps;
  };
  return integral(Math.PI / 4) / integral(Math.PI / 2 - 1e-9);
}

const percent = (x: number) => `${(100 * x).toFixed(1)}%`;

describe.each([
  { springMass: true, repeats: 1 },
  { springMass: true, repeats: 5 },
  { springMass: false, repeats: 1 },
  { springMass: false, repeats: 5 },
])("coverage, spring mass $springMass, $repeats timing(s) per mass", ({ springMass, repeats }) => {
  it("measures slope coverage and k coverage", () => {
    let slopeCovered = 0;
    let kCovered = 0;
    let massCovered = 0;
    let determined = 0;
    const masses = MASSES.flatMap((mass) => Array<number>(repeats).fill(mass));
    const relative: number[] = [];
    for (let seed = 1; seed <= SEEDS; seed++) {
      const s = setup(seed, springMass);
      const fit = fitSession(s, repeats);
      const estimate = stiffnessFromFit(fit);
      if (!estimate) throw new Error("no estimate");
      if (Math.abs(fit.slope - trueSlope(s)) <= fit.slopeSe) slopeCovered++;
      if (Math.abs(estimate.value - hiddenTruth(s).stiffnessNPerM) <= estimate.uncertainty) kCovered++;
      relative.push(estimate.uncertainty / estimate.value);
      const implied = impliedSpringMass(fit, masses);
      if (Math.abs(implied.massKg - hiddenTruth(s).springMassKg) <= implied.uncertaintyKg) {
        massCovered++;
      }
      if (implied.determined) determined++;
    }
    const expected = withinOneT(MASSES.length * repeats - 2);
    relative.sort((a, b) => a - b);
    console.log(
      `coverage, spring mass ${springMass}, ${repeats} per mass: slope ${percent(slopeCovered / SEEDS)} ` +
        `(t predicts ${percent(expected)}), k ${percent(kCovered / SEEDS)}, ` +
        `median Δk/k ${(100 * (relative[SEEDS / 2] ?? Number.NaN)).toFixed(2)}%, ` +
        `m_s within Δm_s ${percent(massCovered / SEEDS)}, printed ${percent(determined / SEEDS)}`,
    );
    // About four standard errors of the simulation itself (0.0075 each).
    expect(Math.abs(slopeCovered / SEEDS - expected)).toBeLessThan(0.03);
    expect(Math.abs(kCovered / SEEDS - expected)).toBeLessThan(0.03);
    // m_s is not: the noise grows with mass, the intercept rests on the light masses, and so least squares
    // overstates its uncertainty. The reveal errs towards saying "cannot be determined".
    expect(massCovered / SEEDS).toBeGreaterThan(expected + 0.1);
  }, 60_000);
});

// σ²/N² = 0.0004 s² at σ = 0.2 s is small against the intercept's own scatter, so it is also tested
// with σ exaggerated tenfold (0.04 s²).
describe("bias from noise", () => {
  const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
  const sdOfMean = (v: number[]) =>
    Math.sqrt(v.reduce((a, x) => a + (x - mean(v)) ** 2, 0) / (v.length - 1) / v.length);

  it.each([0.2, 2])("σ = %f s: intercept 4π²m_s/(3k) + σ²/N², slope unbiased", (sigmaS) => {
    const instruments: Instruments = {
      stopwatch: { sigmaS, resolutionS: 0.01 },
      tape: INSTRUMENTS.tape,
    };
    const excess: number[] = [];
    const slopes: number[] = [];
    for (let seed = 1; seed <= SEEDS; seed++) {
      const s = setup(seed);
      const fit = fitSession(s, 3, instruments);
      const spring = (4 * Math.PI ** 2 * 0.05) / (3 * hiddenTruth(s).stiffnessNPerM);
      excess.push(fit.intercept - spring);
      slopes.push(fit.slope / trueSlope(s));
    }
    const expected = sigmaS ** 2 / 100;
    console.log(
      `bias, σ ${sigmaS} s: intercept minus spring term ${mean(excess).toFixed(5)} ± ` +
        `${sdOfMean(excess).toFixed(5)} s² (σ²/N² = ${expected.toFixed(4)}), ` +
        `slope / true ${mean(slopes).toFixed(5)} ± ${sdOfMean(slopes).toFixed(5)}`,
    );
    expect(Math.abs(mean(excess) - expected)).toBeLessThan(4 * sdOfMean(excess));
    expect(Math.abs(mean(slopes) - 1)).toBeLessThan(4 * sdOfMean(slopes));
    if (sigmaS === 2) expect(mean(excess)).toBeGreaterThan(4 * sdOfMean(excess));
  }, 60_000);
});
