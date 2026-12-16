// The ripple tank "find the wavelength" adapter: hidden value, readings, fit, CSV, URL and the formulas.
import { ripplePoint } from "@physicslab/physics-engine";
import { describe, expect, it } from "vitest";
import { fitLine, type LineFit } from "../src/lib/measurement/fit";
import { toCsv } from "../src/lib/measurement/ripple-csv";
import { pathsFor, pointsFor, wavelengthFromFit } from "../src/lib/measurement/ripple-points";
import {
  addTrial,
  deleteTrial,
  EMPTY_SESSION,
  hiddenTruth,
  MYSTERY_WAVELENGTH,
  parseOrder,
  REACH_M,
  takeReading,
  TAPE_X,
  trueLineXM,
  type MeasureSetup,
  type Reading,
} from "../src/lib/measurement/ripple-readings";
import { parseMeasureUrl, serializeMeasureUrl } from "../src/lib/measurement/ripple-url";

const setup = (changes: Partial<MeasureSetup> = {}): MeasureSetup => ({
  seed: 7,
  noise: true,
  separationM: 0.1,
  distanceM: 0.2,
  ...changes,
});
const UNROUNDED = { sigmaM: TAPE_X.sigmaM, resolutionM: 0 };
const ORDERS = Array.from({ length: 41 }, (_, i) => i - 20);

/** A seed whose hidden wavelength is this one, so a hand example is exact. */
function seedFor(wavelengthM: number): number {
  let seed = 1;
  while (hiddenTruth({ seed }).wavelengthM !== wavelengthM) seed++;
  return seed;
}

function fit(s: MeasureSetup, tape = TAPE_X): LineFit {
  const readings = ORDERS.map((m) => takeReading(s, m, 0, tape)).filter((r): r is Reading => !!r);
  const { x, y } = pointsFor(readings);
  const result = fitLine(x, y);
  if (!result.ok) throw new Error(result.problem);
  return result;
}

describe("the hidden wavelength", () => {
  it("is drawn from the seed on the stated grid, and is repeatable", () => {
    expect(hiddenTruth({ seed: 5 })).toEqual(hiddenTruth({ seed: 5 }));
    const seen = new Set<number>();
    for (let seed = 1; seed <= 600; seed++) {
      const { wavelengthM } = hiddenTruth({ seed });
      expect(wavelengthM).toBeGreaterThanOrEqual(MYSTERY_WAVELENGTH.min);
      expect(wavelengthM).toBeLessThanOrEqual(MYSTERY_WAVELENGTH.max);
      expect(Math.abs(wavelengthM / 0.0005 - Math.round(wavelengthM / 0.0005))).toBeLessThan(1e-9);
      seen.add(wavelengthM);
    }
    expect(seen.size).toBe(41);
  });
});

describe("readings", () => {
  const s = setup({ seed: seedFor(0.02), noise: false });

  it("match the hand example: d = 10 cm, L = 20 cm, lambda = 2 cm", () => {
    expect(trueLineXM(s, 0)).toBe(0);
    expect(trueLineXM(s, 1)).toBeCloseTo(0.042032, 6);
    expect(trueLineXM(s, 2)).toBeCloseTo(0.089549, 6);
    expect(trueLineXM(s, -1)).toBeCloseTo(-0.042032, 6);
    expect(takeReading(s, 1, 0)?.xM).toBe(0.042);
  });

  it("put the two paths a whole number of wavelengths apart, positive towards source 2", () => {
    for (const m of [-2, -1, 1, 2, 3]) {
      const xM = trueLineXM(s, m) as number;
      expect(pathsFor({ order: m, separationM: 0.1, distanceM: 0.2, xM }).pathDifferenceM).toBeCloseTo(m * 0.02, 12);
    }
  });

  it("have no line beyond d, or beyond the reach of the measuring line", () => {
    expect(trueLineXM(s, 5)).toBeUndefined();
    expect(takeReading(s, -5, 0)).toBeUndefined();
    const wide = setup({ seed: seedFor(0.03) });
    // Order 3 exists (9 cm < 10 cm) but crosses 41 cm out.
    expect(trueLineXM(wide, 3)).toBeUndefined();
    for (const m of ORDERS) expect(Math.abs(trueLineXM(wide, m) ?? 0)).toBeLessThanOrEqual(REACH_M);
  });

  it("are repeatable, differ between attempts, and are rounded to 1 mm", () => {
    const noisy = setup();
    expect(takeReading(noisy, 1, 0)).toEqual(takeReading(noisy, 1, 0));
    const seen = new Set<number>();
    for (let a = 0; a < 20; a++) {
      const x = takeReading(noisy, 1, a)?.xM as number;
      expect(Math.abs(x * 1000 - Math.round(x * 1000))).toBeLessThan(1e-9);
      seen.add(x);
    }
    expect(seen.size).toBeGreaterThan(3);
  });

  it("accept only whole orders on the scale", () => {
    expect(parseOrder("2")).toBe(2);
    expect(parseOrder("-3")).toBe(-3);
    expect(parseOrder("21")).toBeUndefined();
    expect(parseOrder("")).toBeUndefined();
    expect(parseOrder("x")).toBeUndefined();
  });
});

describe("the fit", () => {
  it("recovers lambda exactly without noise or rounding, at every setting", () => {
    for (const separationM of [0.06, 0.1, 0.2]) {
      for (const distanceM of [0.1, 0.2, 0.25]) {
        for (let seed = 1; seed <= 40; seed++) {
          const s = setup({ seed, noise: false, separationM, distanceM });
          const line = fit(s, UNROUNDED);
          const value = wavelengthFromFit(line)?.value as number;
          expect(Math.abs(value / hiddenTruth(s).wavelengthM - 1)).toBeLessThan(1e-10);
          expect(Math.abs(line.intercept)).toBeLessThan(1e-10);
        }
      }
    }
  });

  it("with the tape's 1 mm rounding, lambda stays close at the default setting", () => {
    let worst = 0;
    for (let seed = 1; seed <= 600; seed++) {
      const s = setup({ seed, noise: false });
      const value = wavelengthFromFit(fit(s))?.value as number;
      worst = Math.max(worst, Math.abs(value / hiddenTruth(s).wavelengthM - 1));
    }
    console.log(`noise off, rounded: worst error in lambda ${(100 * worst).toFixed(3)}%`);
    expect(worst).toBeLessThan(0.02);
  });

  it("gives no estimate for a slope that is not positive", () => {
    const flat = { ok: true as const, n: 3, slope: 0, intercept: 1, slopeSe: 1, interceptSe: 1, r2: 0, residuals: [] };
    expect(wavelengthFromFit(flat)).toBeNull();
  });
});

// The reading is defined as the line on which the two waves arrive in step. The wave height there also
// falls with distance, so the brightest point on the measuring line sits a little to one side.
describe("the brightest point on the measuring line", () => {
  it("is measured against the line, for the note", () => {
    let worstShift = 0;
    let worstBias = 0;
    for (const separationM of [0.06, 0.1, 0.15, 0.2]) {
      for (const distanceM of [0.1, 0.15, 0.25]) {
        for (const wavelengthM of [0.01, 0.02, 0.03]) {
          const s = setup({ seed: seedFor(wavelengthM), noise: false, separationM, distanceM });
          const params = { separationM, wavelengthM, frequencyHz: 1, amplitudeM: 0.002 };
          const bright = (xM: number) => ripplePoint(params, xM, distanceM).meanSquareM2;
          let top = 0;
          let bottom = 0;
          let lines = 0;
          for (const m of ORDERS) {
            const xM = trueLineXM(s, m);
            if (xM === undefined) continue;
            // Search within 0.45 of a wavelength of path difference each side of the line.
            const delta = (x: number) => pathsFor({ order: m, separationM, distanceM, xM: x }).pathDifferenceM;
            const edge = (sign: number) => {
              let x = xM;
              while (sign * (delta(x) - m * wavelengthM) < 0.45 * wavelengthM && Math.abs(x) < 1) x += sign * 1e-4;
              return x;
            };
            let low = edge(-1);
            let high = edge(1);
            for (let i = 0; i < 100; i++) {
              const a = low + (high - low) / 3;
              const b = high - (high - low) / 3;
              if (bright(a) < bright(b)) low = a;
              else high = b;
            }
            const found = delta(low);
            worstShift = Math.max(worstShift, Math.abs(found - m * wavelengthM) / wavelengthM);
            top += m * found;
            bottom += m * m;
            lines++;
          }
          if (lines >= 5) worstBias = Math.max(worstBias, Math.abs(top / bottom / wavelengthM - 1));
        }
      }
    }
    console.log(
      `brightest point: worst shift ${(100 * worstShift).toFixed(1)}% of lambda, worst bias in lambda ${(100 * worstBias).toFixed(2)}%`,
    );
    expect(worstShift).toBeLessThan(0.08);
    expect(worstBias).toBeLessThan(0.02);
  });
});

describe("the session", () => {
  it("numbers trials, skips a missing line, and deleting keeps numbers", () => {
    const s = setup({ seed: seedFor(0.02) });
    let session = addTrial(EMPTY_SESSION, s, 1);
    expect(addTrial(session, s, 9)).toBe(session);
    session = addTrial(addTrial(session, s, 1), s, -2);
    expect(session.trials.map((t) => t.number)).toEqual([1, 2, 3]);
    expect(deleteTrial(session, 2).trials.map((t) => t.number)).toEqual([1, 3]);
  });
});

describe("CSV and URL", () => {
  it("writes the readings and never the hidden value", () => {
    const s = setup({ seed: 4242 });
    const session = addTrial(addTrial(EMPTY_SESSION, s, 1), s, -1);
    const csv = toCsv(s, session.trials);
    expect(csv).toContain("# Random seed: 4242");
    expect(csv).toContain("trial,order m,d (cm),L (cm),x (cm),r1 (cm),r2 (cm),path difference (cm)");
    expect(csv.split("\n").filter((line) => /^\d/.test(line))).toHaveLength(2);
    expect(csv).not.toMatch(/true|hidden|reveal|wavelength.*=/i);
  });

  it("round-trips and ignores junk", () => {
    const s = setup({ seed: 99, noise: false, separationM: 0.125, distanceM: 0.15 });
    expect(parseMeasureUrl(serializeMeasureUrl(s))).toEqual(s);
    const junk = parseMeasureUrl("?seed=abc&d=99&L=zzz&noise=maybe");
    expect(junk).toEqual({ seed: undefined, noise: true, separationM: 0.2, distanceM: 0.2 });
  });
});
