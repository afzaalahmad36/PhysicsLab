import { describe, expect, it } from "vitest";
import {
  RIPPLE_CORE_RADIUS_M,
  rippleDisplacementM,
  rippleLineXM,
  ripplePoint,
  rippleQuantities,
  type RippleParams,
} from "../src";

const tank: RippleParams = {
  separationM: 0.1,
  wavelengthM: 0.02,
  frequencyHz: 10,
  amplitudeM: 0.002,
};
const inCycles = (values: number[]) => values.map((v) => Number((v / tank.wavelengthM).toFixed(6)));

describe("ripple tank quantities", () => {
  it("has v = fλ and 10 nodal and 9 antinodal lines for d = 5λ", () => {
    const q = rippleQuantities(tank);
    expect(q.speedMps).toBeCloseTo(0.2, 12);
    expect(q.periodS).toBe(0.1);
    expect(inCycles(q.nodalPathDifferencesM)).toEqual([
      -4.5, -3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5, 4.5,
    ]);
    expect(inCycles(q.antinodalPathDifferencesM)).toEqual([-4, -3, -2, -1, 0, 1, 2, 3, 4]);
  });
  it("swaps the two sets when the sources are opposite", () => {
    const q = rippleQuantities({ ...tank, phaseRad: Math.PI });
    expect(inCycles(q.nodalPathDifferencesM)).toEqual([-4, -3, -2, -1, 0, 1, 2, 3, 4]);
    expect(q.antinodalPathDifferencesM).toHaveLength(10);
  });
});

describe("ripple tank field", () => {
  it("matches the hand example at a nodal point", () => {
    const point = ripplePoint(tank, 0.05, 0.075);
    expect(point.distance1M).toBeCloseTo(0.125, 12);
    expect(point.distance2M).toBeCloseTo(0.075, 12);
    expect(point.phaseDifferenceCycles).toBeCloseTo(-2.5, 10);
    expect(point.meanSquareM2).toBeCloseTo(6.774e-9, 12);
  });
  it("adds in full on the y axis in phase, and cancels there in opposite phase", () => {
    const a = tank.amplitudeM * Math.sqrt(RIPPLE_CORE_RADIUS_M / Math.hypot(0.05, 0.12));
    expect(ripplePoint(tank, 0, 0.12).meanSquareM2).toBeCloseTo(2 * a * a, 14);
    expect(ripplePoint({ ...tank, phaseRad: Math.PI }, 0, 0.12).meanSquareM2).toBeLessThan(1e-30);
  });
  it("is the sum of the two waves at all times", () => {
    const p = { ...tank, phaseRad: 1 };
    const { distance1M: r1, distance2M: r2 } = ripplePoint(p, 0.03, 0.07);
    const k = (2 * Math.PI) / p.wavelengthM;
    const wave = (r: number, phase: number, t: number) =>
      p.amplitudeM *
      Math.sqrt(RIPPLE_CORE_RADIUS_M / r) *
      Math.sin(k * r - 2 * Math.PI * p.frequencyHz * t + phase);
    for (const t of [0, 0.013, 0.05, 0.091]) {
      expect(rippleDisplacementM(p, 0.03, 0.07, t)).toBeCloseTo(wave(r1, 0, t) + wave(r2, 1, t), 15);
    }
  });
  it("has the period 1/f, and its mean square over a period is meanSquareM2", () => {
    expect(rippleDisplacementM(tank, 0.02, 0.06, 0.123)).toBeCloseTo(
      rippleDisplacementM(tank, 0.02, 0.06, 0.023),
      15,
    );
    let sum = 0;
    for (let i = 0; i < 100; i++) sum += rippleDisplacementM(tank, 0.02, 0.06, i / 1000) ** 2;
    expect(sum / 100).toBeCloseTo(ripplePoint(tank, 0.02, 0.06).meanSquareM2, 15);
  });
  it("is mirrored left to right for sources in phase", () => {
    expect(rippleDisplacementM(tank, -0.033, 0.08, 0.017)).toBeCloseTo(
      rippleDisplacementM(tank, 0.033, 0.08, 0.017),
      15,
    );
  });
  it("leaves the known remainder −v²y/(4r²) in the wave equation", () => {
    // The remainder of each source is −v² yᵢ/(4rᵢ²), and the two add.
    const k = (2 * Math.PI) / tank.wavelengthM;
    const omega = 2 * Math.PI * tank.frequencyHz;
    const speed = tank.frequencyHz * tank.wavelengthM;
    const [x, y, t, h, ht] = [0.03, 0.07, 0.021, 1e-5, 1e-5];
    const field = (xx: number, yy: number, tt: number) => rippleDisplacementM(tank, xx, yy, tt);
    const ytt = (field(x, y, t + ht) - 2 * field(x, y, t) + field(x, y, t - ht)) / (ht * ht);
    const laplacian =
      (field(x + h, y, t) + field(x - h, y, t) + field(x, y + h, t) + field(x, y - h, t) -
        4 * field(x, y, t)) /
      (h * h);
    const { distance1M: r1, distance2M: r2 } = ripplePoint(tank, x, y);
    const single = (r: number) =>
      tank.amplitudeM * Math.sqrt(RIPPLE_CORE_RADIUS_M / r) * Math.sin(k * r - omega * t);
    const remainder = -(speed ** 2) * (single(r1) / (4 * r1 ** 2) + single(r2) / (4 * r2 ** 2));
    expect(ytt - speed ** 2 * laplacian).toBeCloseTo(remainder, 5);
    expect(Math.abs(remainder)).toBeGreaterThan(5e-4);
  });
  it("gives the same numbers every time", () => {
    expect(ripplePoint(tank, 0.011, 0.042)).toEqual(ripplePoint(tank, 0.011, 0.042));
  });
});

describe("ripple tank lines", () => {
  it("are hyperbolas of constant path difference", () => {
    for (const delta of rippleQuantities(tank).nodalPathDifferencesM) {
      for (const y of [0, 0.03, 0.2]) {
        const x = rippleLineXM(tank.separationM, delta, y);
        expect(ripplePoint(tank, x, y).pathDifferenceM).toBeCloseTo(delta, 12);
      }
    }
    expect(rippleLineXM(0.1, 0, 0.3)).toBeCloseTo(0, 15);
  });
  it("sit where the validation table says on a screen at 0.5 m", () => {
    expect(rippleLineXM(0.1, -0.02, 0.5)).toBeCloseTo(0.10255, 5);
    expect(rippleLineXM(0.05, -0.02, 0.5)).toBeCloseTo(0.21845, 5);
  });
  it("approach sin θ = −Δ/d far away", () => {
    const x = rippleLineXM(0.1, -0.04, 1000);
    expect(x / Math.hypot(x, 1000)).toBeCloseTo(0.4, 6);
  });
});

describe("ripple tank input", () => {
  it("rejects values outside the model", () => {
    for (const bad of [
      { separationM: 0 },
      { wavelengthM: -1 },
      { frequencyHz: 0 },
      { amplitudeM: -1 },
      { phaseRad: Number.NaN },
    ]) {
      expect(() => rippleQuantities({ ...tank, ...bad })).toThrow(RangeError);
    }
    expect(() => ripplePoint(tank, Number.NaN, 0)).toThrow(RangeError);
    expect(() => rippleDisplacementM(tank, 0, 0, Infinity)).toThrow(RangeError);
    expect(() => rippleLineXM(0.1, 0.1, 0)).toThrow(RangeError);
  });
});
