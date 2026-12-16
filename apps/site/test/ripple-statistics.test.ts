// What noise does to the fitted wavelength. The figures are measured and printed; nothing is tuned.
// See docs/validation/measurement.md.
import { describe, expect, it } from "vitest";
import { fitLine, type LineFit } from "../src/lib/measurement/fit";
import { pointsFor, wavelengthFromFit } from "../src/lib/measurement/ripple-points";
import { hiddenTruth, takeReading, type MeasureSetup, type Reading } from "../src/lib/measurement/ripple-readings";

const SEEDS = 4000;
/** Lines that exist and are in reach for every hidden wavelength at the default setting. */
const ORDERS = [-2, -1, 0, 1, 2];

const setup = (seed: number): MeasureSetup => ({ seed, noise: true, separationM: 0.1, distanceM: 0.2 });

function fitSession(s: MeasureSetup, repeats: number): LineFit {
  const readings = ORDERS.flatMap((order) =>
    Array.from({ length: repeats }, (_, attempt) => takeReading(s, order, attempt) as Reading),
  );
  const { x, y } = pointsFor(readings);
  const result = fitLine(x, y);
  if (!result.ok) throw new Error(result.problem);
  return result;
}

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

describe.each([1, 5])("coverage and bias, %i reading(s) per line", (repeats) => {
  it("measures them", () => {
    let covered = 0;
    const relative: number[] = [];
    const ratios: number[] = [];
    for (let seed = 1; seed <= SEEDS; seed++) {
      const s = setup(seed);
      const estimate = wavelengthFromFit(fitSession(s, repeats));
      if (!estimate) throw new Error("no estimate");
      const { wavelengthM } = hiddenTruth(s);
      if (Math.abs(estimate.value - wavelengthM) <= estimate.uncertainty) covered++;
      relative.push(estimate.uncertainty / estimate.value);
      ratios.push(estimate.value / wavelengthM);
    }
    const expected = withinOneT(ORDERS.length * repeats - 2);
    relative.sort((a, b) => a - b);
    const mean = ratios.reduce((a, b) => a + b, 0) / SEEDS;
    console.log(
      `coverage, ${repeats} per line: lambda ${percent(covered / SEEDS)} (t predicts ${percent(expected)}), ` +
        `median Δλ/λ ${(100 * (relative[SEEDS / 2] ?? Number.NaN)).toFixed(2)}%, mean lambda / true ${mean.toFixed(5)}`,
    );
    // The error in Δ is not the same for every line: a position error moves Δ most in the middle and less
    // further out, where the points have the most weight. So the error bar is a little cautious.
    expect(covered / SEEDS - expected).toBeGreaterThan(-0.02);
    expect(covered / SEEDS - expected).toBeLessThan(0.08);
    expect(Math.abs(mean - 1)).toBeLessThan(0.001);
  }, 60_000);
});
