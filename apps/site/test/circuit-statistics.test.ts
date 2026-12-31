// What noise and rounding do to the fitted resistance. The figures are measured and printed; nothing is tuned.
// See docs/validation/measurement.md.
import { describe, expect, it } from "vitest";
import { fitLine } from "../src/lib/measurement/fit";
import { pointsFor, resistanceFromFit } from "../src/lib/measurement/circuit-points";
import { hiddenTruth, takeReading } from "../src/lib/measurement/circuit-readings";

const SEEDS = 4000;
const VOLTAGES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

/** P(|T| < 1) for Student's t with `df` degrees of freedom, by numerical integration. */
function withinOneT(df: number): number {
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

function estimate(seed: number, noise: boolean) {
  const { x, y } = pointsFor(VOLTAGES.map((v) => takeReading({ seed, noise }, v, 0)));
  const fit = fitLine(x, y);
  if (!fit.ok) throw new Error(fit.problem);
  const result = resistanceFromFit(fit);
  if (!result) throw new Error("no estimate");
  return result;
}

const BANDS: [number, number][] = [
  [10, 50],
  [50, 200],
  [200, 500],
  [500, 1000],
];

describe.each(BANDS)("noise on, hidden R from %i to %i ohm, 12 voltages", (low, high) => {
  it("measures coverage, bias and spread", () => {
    let covered = 0;
    let count = 0;
    const relative: number[] = [];
    const ratios: number[] = [];
    for (let seed = 1; seed <= SEEDS; seed++) {
      const { resistanceOhm } = hiddenTruth({ seed });
      if (resistanceOhm < low || resistanceOhm > high) continue;
      const e = estimate(seed, true);
      count++;
      if (Math.abs(e.value - resistanceOhm) <= e.uncertainty) covered++;
      relative.push(e.uncertainty / e.value);
      ratios.push(e.value / resistanceOhm);
    }
    relative.sort((a, b) => a - b);
    const mean = ratios.reduce((a, b) => a + b, 0) / count;
    const expected = withinOneT(VOLTAGES.length - 2);
    console.log(
      `R ${low} to ${high} ohm: n ${count}, R within ΔR ${percent(covered / count)} (t predicts ${percent(expected)}), ` +
        `median ΔR/R ${(100 * (relative[count >> 1] ?? Number.NaN)).toFixed(2)}%, mean R / true ${mean.toFixed(5)}`,
    );
    expect(covered / count - expected).toBeGreaterThan(-0.06);
    expect(covered / count - expected).toBeLessThan(0.06);
    // Noise is on the current only, so there is no pull of the slope towards zero.
    expect(Math.abs(mean - 1)).toBeLessThan(0.01);
  });
});

describe("noise off: the only error is the ammeter's rounding", () => {
  it("measures the worst error over the hidden resistances", () => {
    let worst = 0;
    let worstAt = 0;
    for (let seed = 1; seed <= 600; seed++) {
      const { resistanceOhm } = hiddenTruth({ seed });
      const error = Math.abs(estimate(seed, false).value - resistanceOhm) / resistanceOhm;
      if (error > worst) {
        worst = error;
        worstAt = resistanceOhm;
      }
    }
    console.log(`noise off, 12 voltages: worst error ${(100 * worst).toFixed(2)}% at R = ${worstAt} ohm`);
    expect(worst).toBeLessThan(0.1);
  });
});
