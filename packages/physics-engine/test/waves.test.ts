import { describe, expect, it } from "vitest";
import {
  fixedStringDisplacementM,
  fixedStringQuantities,
  fixedStringTransverseVelocityMps,
  stringWaveSpeedMps,
  travellingWaveDisplacementM,
  travellingWaveQuantities,
  travellingWaveTransverseVelocityMps,
  type FixedStringParams,
  type TravellingWaveParams,
} from "../src";

const travelling: TravellingWaveParams = {
  tensionN: 40,
  linearDensityKgPerM: 0.01,
  amplitudeM: 0.01,
  frequencyHz: 50,
};
const fixed: FixedStringParams = {
  tensionN: 40,
  linearDensityKgPerM: 0.01,
  lengthM: 1.2,
  harmonic: 2,
  amplitudeM: 0.02,
};

// Central second differences of y, to check the wave equation.
const h = 1e-4;
function waveEquationResidual(
  y: (x: number, t: number) => number,
  speedMps: number,
  x: number,
  t: number,
): { ytt: number; vvyxx: number } {
  const ytt = (y(x, t + h) - 2 * y(x, t) + y(x, t - h)) / (h * h);
  const yxx = (y(x + h, t) - 2 * y(x, t) + y(x - h, t)) / (h * h);
  return { ytt, vvyxx: speedMps * speedMps * yxx };
}

describe("string wave speed", () => {
  it("is √(T/μ)", () => {
    expect(stringWaveSpeedMps(40, 0.01)).toBeCloseTo(63.2456, 4);
    expect(stringWaveSpeedMps(4, 1)).toBe(2);
  });
  it("rises with tension and falls with density", () => {
    expect(stringWaveSpeedMps(80, 0.01)).toBeGreaterThan(stringWaveSpeedMps(40, 0.01));
    expect(stringWaveSpeedMps(40, 0.02)).toBeLessThan(stringWaveSpeedMps(40, 0.01));
  });
  it("rejects values that are not positive", () => {
    expect(() => stringWaveSpeedMps(0, 1)).toThrow(RangeError);
    expect(() => stringWaveSpeedMps(1, -1)).toThrow(RangeError);
    expect(() => stringWaveSpeedMps(Number.NaN, 1)).toThrow(RangeError);
  });
});

describe("travelling wave", () => {
  it("matches the hand example", () => {
    const q = travellingWaveQuantities(travelling);
    expect(q.speedMps).toBeCloseTo(63.2456, 4);
    expect(q.wavelengthM).toBeCloseTo(1.26491, 5);
    expect(q.waveNumberRadPerM).toBeCloseTo(4.96729, 5);
    expect(q.angularFrequencyRadPerS).toBeCloseTo(314.159, 3);
    expect(q.periodS).toBeCloseTo(0.02, 12);
    expect(q.maxTransverseSpeedMps).toBeCloseTo(3.14159, 5);
    expect(q.maxSlope).toBeCloseTo(0.0497, 4);
    expect(travellingWaveDisplacementM(travelling, 0.3, 0.004)).toBeCloseTo(0.0023143, 7);
    expect(travellingWaveDisplacementM({ ...travelling, direction: -1 }, 0.3, 0.004)).toBeCloseTo(
      0.0038459,
      7,
    );
  });

  it("obeys v = fλ", () => {
    const q = travellingWaveQuantities(travelling);
    expect(q.wavelengthM * travelling.frequencyHz).toBeCloseTo(q.speedMps, 10);
    expect(q.angularFrequencyRadPerS / q.waveNumberRadPerM).toBeCloseTo(q.speedMps, 9);
  });

  it.each([1, -1] as const)("solves the wave equation (direction %i)", (direction) => {
    const p = { ...travelling, direction, phaseRad: 0.7 };
    const { speedMps } = travellingWaveQuantities(p);
    for (const [x, t] of [
      [0.1, 0.001],
      [0.9, 0.013],
      [2.3, 0.0071],
    ] as const) {
      const r = waveEquationResidual((xx, tt) => travellingWaveDisplacementM(p, xx, tt), speedMps, x, t);
      expect(r.ytt).toBeCloseTo(r.vvyxx, 0);
      expect(Math.abs(r.ytt - r.vvyxx)).toBeLessThan(1e-3 * Math.abs(r.ytt) + 1);
    }
  });

  it("moves its crest at the wave speed, in the stated direction", () => {
    const { speedMps } = travellingWaveQuantities(travelling);
    const crestAt0 = travellingWaveDisplacementM(travelling, 0.1, 0);
    const dt = 0.003;
    expect(travellingWaveDisplacementM(travelling, 0.1 + speedMps * dt, dt)).toBeCloseTo(crestAt0, 12);
    const back = { ...travelling, direction: -1 as const };
    expect(travellingWaveDisplacementM(back, 0.1 - speedMps * dt, dt)).toBeCloseTo(
      travellingWaveDisplacementM(back, 0.1, 0),
      12,
    );
  });

  it("repeats after one period and one wavelength", () => {
    const q = travellingWaveQuantities(travelling);
    const y = travellingWaveDisplacementM(travelling, 0.37, 0.0123);
    expect(travellingWaveDisplacementM(travelling, 0.37, 0.0123 + q.periodS)).toBeCloseTo(y, 12);
    expect(travellingWaveDisplacementM(travelling, 0.37 + q.wavelengthM, 0.0123)).toBeCloseTo(y, 12);
  });

  it("has a velocity that is the time derivative and peaks at Aω, not v", () => {
    const q = travellingWaveQuantities(travelling);
    const dt = 1e-7;
    const numeric =
      (travellingWaveDisplacementM(travelling, 0.3, 0.004 + dt) -
        travellingWaveDisplacementM(travelling, 0.3, 0.004 - dt)) /
      (2 * dt);
    expect(travellingWaveTransverseVelocityMps(travelling, 0.3, 0.004)).toBeCloseTo(numeric, 4);
    let peak = 0;
    for (let i = 0; i < 2000; i++) {
      peak = Math.max(peak, Math.abs(travellingWaveTransverseVelocityMps(travelling, 0.3, i * 1e-5)));
    }
    expect(peak).toBeCloseTo(q.maxTransverseSpeedMps, 4);
    expect(peak).toBeLessThan(q.speedMps);
  });

  it("starts with the phase φ", () => {
    const p = { ...travelling, phaseRad: Math.PI / 2 };
    expect(travellingWaveDisplacementM(p, 0, 0)).toBeCloseTo(p.amplitudeM, 12);
  });

  it("rejects bad inputs", () => {
    expect(() => travellingWaveQuantities({ ...travelling, frequencyHz: 0 })).toThrow(RangeError);
    expect(() => travellingWaveQuantities({ ...travelling, amplitudeM: -1 })).toThrow(RangeError);
    expect(() => travellingWaveQuantities({ ...travelling, tensionN: 0 })).toThrow(RangeError);
    expect(() => travellingWaveQuantities({ ...travelling, phaseRad: Number.NaN })).toThrow(RangeError);
    expect(travellingWaveQuantities({ ...travelling, amplitudeM: 0 }).maxSlope).toBe(0);
  });
});

describe("superposition", () => {
  it("two opposite waves of equal size make 2A sin(kx) cos(ωt)", () => {
    const { waveNumberRadPerM: k, angularFrequencyRadPerS: w } = travellingWaveQuantities(travelling);
    for (const [x, t] of [
      [0.2, 0.001],
      [0.7, 0.0093],
      [1.9, 0.017],
    ] as const) {
      const sum =
        travellingWaveDisplacementM(travelling, x, t) +
        travellingWaveDisplacementM({ ...travelling, direction: -1 }, x, t);
      expect(sum).toBeCloseTo(2 * travelling.amplitudeM * Math.sin(k * x) * Math.cos(w * t), 12);
    }
  });
});

describe("string fixed at both ends", () => {
  it("matches the hand example", () => {
    const q1 = fixedStringQuantities({ ...fixed, harmonic: 1 });
    expect(q1.fundamentalHz).toBeCloseTo(26.3523, 4);
    expect(q1.wavelengthM).toBeCloseTo(2.4, 12);
    expect(fixedStringQuantities({ ...fixed, harmonic: 2 }).frequencyHz).toBeCloseTo(52.7046, 4);
    expect(fixedStringQuantities({ ...fixed, harmonic: 2 }).wavelengthM).toBeCloseTo(1.2, 12);
    expect(fixedStringQuantities({ ...fixed, harmonic: 3 }).frequencyHz).toBeCloseTo(79.0569, 4);
    expect(fixedStringQuantities({ ...fixed, harmonic: 3 }).wavelengthM).toBeCloseTo(0.8, 12);
    expect(fixedStringDisplacementM(fixed, 0.2, 0.004)).toBeCloseTo(0.0042211, 7);
  });

  it("has harmonics that are whole multiples of the fundamental", () => {
    const f1 = fixedStringQuantities({ ...fixed, harmonic: 1 }).frequencyHz;
    for (let n = 1; n <= 8; n++) {
      expect(fixedStringQuantities({ ...fixed, harmonic: n }).frequencyHz).toBeCloseTo(n * f1, 9);
    }
  });

  it("fits n half-wavelengths on the string", () => {
    for (let n = 1; n <= 8; n++) {
      const q = fixedStringQuantities({ ...fixed, harmonic: n });
      expect((n * q.wavelengthM) / 2).toBeCloseTo(fixed.lengthM, 12);
      expect(q.frequencyHz * q.wavelengthM).toBeCloseTo(q.speedMps, 9);
    }
  });

  it("keeps both ends still for all times and harmonics", () => {
    for (let n = 1; n <= 6; n++) {
      const p = { ...fixed, harmonic: n };
      for (const t of [0, 0.001, 0.0137, 0.5]) {
        expect(Math.abs(fixedStringDisplacementM(p, 0, t))).toBeLessThan(1e-15);
        expect(Math.abs(fixedStringDisplacementM(p, p.lengthM, t))).toBeLessThan(1e-15);
      }
    }
  });

  it("lists n + 1 nodes and n antinodes in the right places", () => {
    for (let n = 1; n <= 6; n++) {
      const p = { ...fixed, harmonic: n };
      const q = fixedStringQuantities(p);
      expect(q.nodesM).toHaveLength(n + 1);
      expect(q.antinodesM).toHaveLength(n);
      expect(q.nodesM[0]).toBe(0);
      expect(q.nodesM[n]).toBeCloseTo(p.lengthM, 12);
      for (const x of q.nodesM) {
        expect(Math.abs(fixedStringDisplacementM(p, x, 0.0021))).toBeLessThan(1e-12);
      }
      for (const x of q.antinodesM) {
        expect(Math.abs(fixedStringDisplacementM(p, x, 0))).toBeCloseTo(p.amplitudeM, 12);
      }
    }
  });

  it("solves the wave equation", () => {
    const p = { ...fixed, harmonic: 3 };
    const { speedMps } = fixedStringQuantities(p);
    for (const [x, t] of [
      [0.3, 0.001],
      [0.55, 0.0041],
    ] as const) {
      const r = waveEquationResidual((xx, tt) => fixedStringDisplacementM(p, xx, tt), speedMps, x, t);
      expect(Math.abs(r.ytt - r.vvyxx)).toBeLessThan(1e-3 * Math.abs(r.ytt) + 1);
    }
  });

  it("repeats after one period", () => {
    const q = fixedStringQuantities(fixed);
    expect(fixedStringDisplacementM(fixed, 0.3, 0.0031 + q.periodS)).toBeCloseTo(
      fixedStringDisplacementM(fixed, 0.3, 0.0031),
      12,
    );
  });

  it("has a velocity that is the time derivative", () => {
    const dt = 1e-7;
    const numeric =
      (fixedStringDisplacementM(fixed, 0.2, 0.004 + dt) - fixedStringDisplacementM(fixed, 0.2, 0.004 - dt)) /
      (2 * dt);
    expect(fixedStringTransverseVelocityMps(fixed, 0.2, 0.004)).toBeCloseTo(numeric, 4);
  });

  it("equals the sum of the two opposite travelling waves", () => {
    const q = fixedStringQuantities(fixed);
    // y = B sin(kx) cos(ωt), and each travelling wave has amplitude B / 2.
    const p: TravellingWaveParams = {
      tensionN: fixed.tensionN,
      linearDensityKgPerM: fixed.linearDensityKgPerM,
      amplitudeM: fixed.amplitudeM / 2,
      frequencyHz: q.frequencyHz,
    };
    for (const [x, t] of [
      [0.2, 0.004],
      [0.9, 0.0123],
    ] as const) {
      const sum =
        travellingWaveDisplacementM(p, x, t) +
        travellingWaveDisplacementM({ ...p, direction: -1 }, x, t);
      expect(fixedStringDisplacementM(fixed, x, t)).toBeCloseTo(sum, 12);
    }
  });

  it("rejects bad inputs", () => {
    expect(() => fixedStringQuantities({ ...fixed, harmonic: 0 })).toThrow(RangeError);
    expect(() => fixedStringQuantities({ ...fixed, harmonic: 1.5 })).toThrow(RangeError);
    expect(() => fixedStringQuantities({ ...fixed, lengthM: 0 })).toThrow(RangeError);
    expect(() => fixedStringDisplacementM(fixed, -0.1, 0)).toThrow(RangeError);
    expect(() => fixedStringDisplacementM(fixed, 1.3, 0)).toThrow(RangeError);
  });
});

describe("determinism", () => {
  it("gives identical values for identical inputs", () => {
    const a = [0, 1, 2, 3].map((i) => travellingWaveDisplacementM(travelling, 0.1 * i, 0.001 * i));
    const b = [0, 1, 2, 3].map((i) => travellingWaveDisplacementM(travelling, 0.1 * i, 0.001 * i));
    expect(a).toEqual(b);
    expect(fixedStringQuantities(fixed)).toEqual(fixedStringQuantities(fixed));
  });
});
