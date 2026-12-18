import { describe, expect, it } from "vitest";
import {
  circuitSweepCurrentA,
  circuitTotalResistanceOhm,
  solveCircuit,
  type CircuitLayout,
  type CircuitParams,
} from "../src";

const base = { sourceVoltageV: 6, resistor1Ohm: 20, resistor2Ohm: 30 };
const circuit = (layout: CircuitLayout, extra: Partial<CircuitParams> = {}): CircuitParams => ({
  layout,
  ...base,
  ...extra,
});

describe("circuit hand examples (docs/validation/circuit.md)", () => {
  it("single: 6 V across 20 Ω gives 0.3 A and 1.8 W", () => {
    const s = solveCircuit(circuit("single"));
    expect(s.resistors).toHaveLength(1);
    expect(s.totalResistanceOhm).toBe(20);
    expect(s.totalCurrentA).toBeCloseTo(0.3, 12);
    expect(s.powerW).toBeCloseTo(1.8, 12);
  });

  it("series: 50 Ω, 0.12 A, 2.4 V and 3.6 V, 0.72 W", () => {
    const s = solveCircuit(circuit("series"));
    expect(s.totalResistanceOhm).toBe(50);
    expect(s.totalCurrentA).toBeCloseTo(0.12, 12);
    expect(s.resistors.map((r) => r.currentA)).toEqual([s.totalCurrentA, s.totalCurrentA]);
    expect(s.resistors[0]?.voltageV).toBeCloseTo(2.4, 12);
    expect(s.resistors[1]?.voltageV).toBeCloseTo(3.6, 12);
    expect(s.powerW).toBeCloseTo(0.72, 12);
    expect(s.resistors[0]?.powerW).toBeCloseTo(0.288, 12);
    expect(s.resistors[1]?.powerW).toBeCloseTo(0.432, 12);
  });

  it("parallel: 12 Ω, 0.5 A as 0.3 A and 0.2 A, 3 W", () => {
    const s = solveCircuit(circuit("parallel"));
    expect(s.totalResistanceOhm).toBeCloseTo(12, 12);
    expect(s.totalCurrentA).toBeCloseTo(0.5, 12);
    expect(s.resistors.map((r) => r.voltageV)).toEqual([6, 6]);
    expect(s.resistors[0]?.currentA).toBeCloseTo(0.3, 12);
    expect(s.resistors[1]?.currentA).toBeCloseTo(0.2, 12);
    expect(s.powerW).toBeCloseTo(3, 12);
    expect(s.resistors[0]?.powerW).toBeCloseTo(1.8, 12);
    expect(s.resistors[1]?.powerW).toBeCloseTo(1.2, 12);
  });

  it("two equal 40 Ω resistors: 80 Ω in series, 20 Ω in parallel", () => {
    const equal = { resistor1Ohm: 40, resistor2Ohm: 40 };
    expect(circuitTotalResistanceOhm(circuit("series", equal))).toBe(80);
    expect(circuitTotalResistanceOhm(circuit("parallel", equal))).toBe(20);
  });

  it("ignores the second resistor for the single layout", () => {
    const a = solveCircuit({ layout: "single", sourceVoltageV: 6, resistor1Ohm: 20 });
    const b = solveCircuit(circuit("single", { resistor2Ohm: 999 }));
    expect(a).toEqual(b);
  });
});

describe("Kirchhoff's rules and energy, over a grid of circuits", () => {
  const voltages = [0, 0.5, 3, 7.5, 12];
  const resistances = [10, 22, 47, 100, 330, 1000];
  const layouts: CircuitLayout[] = ["single", "series", "parallel"];

  for (const layout of layouts) {
    it(`${layout}: voltage and current rules hold and the powers add up`, () => {
      for (const v of voltages) {
        for (const r1 of resistances) {
          for (const r2 of resistances) {
            const s = solveCircuit({ layout, sourceVoltageV: v, resistor1Ohm: r1, resistor2Ohm: r2 });
            const [a, b] = s.resistors;
            for (const part of s.resistors) {
              // Ohm's law for each resistor.
              expect(part.voltageV).toBeCloseTo(part.currentA * part.resistanceOhm, 9);
            }
            const sumPowerW = s.resistors.reduce((sum, part) => sum + part.powerW, 0);
            expect(sumPowerW).toBeCloseTo(s.powerW, 9);
            expect(s.totalCurrentA * s.totalResistanceOhm).toBeCloseTo(v, 9);
            if (layout === "series" && a && b) {
              expect(a.voltageV + b.voltageV).toBeCloseTo(v, 9);
              expect(a.currentA).toBe(b.currentA);
              expect(s.totalResistanceOhm).toBeGreaterThan(Math.max(r1, r2));
            }
            if (layout === "parallel" && a && b) {
              expect(a.currentA + b.currentA).toBeCloseTo(s.totalCurrentA, 9);
              expect(a.voltageV).toBe(b.voltageV);
              expect(s.totalResistanceOhm).toBeLessThan(Math.min(r1, r2));
            }
          }
        }
      }
    });
  }

  it("shares the voltage in series and the current in parallel in the ratio of the formulas", () => {
    const series = solveCircuit(circuit("series"));
    expect(series.resistors[0]?.voltageV).toBeCloseTo((6 * 20) / 50, 12);
    const parallel = solveCircuit(circuit("parallel"));
    expect(parallel.resistors[0]?.currentA).toBeCloseTo((parallel.totalCurrentA * 30) / 50, 12);
  });
});

describe("limits and refusals", () => {
  it("gives zero current and power at zero volts", () => {
    const s = solveCircuit(circuit("series", { sourceVoltageV: 0 }));
    expect(s.totalCurrentA).toBe(0);
    expect(s.powerW).toBe(0);
    expect(s.resistors.every((r) => r.voltageV === 0 && r.currentA === 0)).toBe(true);
  });

  it("refuses zero or negative resistance, negative or non-finite voltage, and a missing second resistor", () => {
    expect(() => solveCircuit(circuit("single", { resistor1Ohm: 0 }))).toThrow(RangeError);
    expect(() => solveCircuit(circuit("series", { resistor2Ohm: -1 }))).toThrow(RangeError);
    expect(() => solveCircuit(circuit("parallel", { resistor2Ohm: undefined }))).toThrow(RangeError);
    expect(() => solveCircuit(circuit("single", { sourceVoltageV: -1 }))).toThrow(RangeError);
    expect(() => solveCircuit(circuit("single", { sourceVoltageV: Number.NaN }))).toThrow(RangeError);
    expect(() => solveCircuit(circuit("single", { resistor1Ohm: Number.POSITIVE_INFINITY }))).toThrow(RangeError);
  });

  it("is deterministic", () => {
    expect(solveCircuit(circuit("parallel"))).toEqual(solveCircuit(circuit("parallel")));
  });
});

describe("sweep", () => {
  it("is a line through the origin with slope 1/R, for every layout", () => {
    const voltages = Float64Array.from({ length: 25 }, (_, i) => i * 0.5);
    for (const layout of ["single", "series", "parallel"] as const) {
      const p = circuit(layout);
      const currentA = circuitSweepCurrentA(p, voltages);
      const resistanceOhm = circuitTotalResistanceOhm(p);
      expect(currentA[0]).toBe(0);
      for (let i = 0; i < voltages.length; i++) {
        expect(currentA[i]).toBeCloseTo((voltages[i] as number) / resistanceOhm, 12);
        // The same as solving the circuit at that voltage.
        expect(currentA[i]).toBeCloseTo(
          solveCircuit({ ...p, sourceVoltageV: voltages[i] as number }).totalCurrentA,
          12,
        );
      }
    }
  });

  it("refuses a negative voltage", () => {
    expect(() => circuitSweepCurrentA(circuit("single"), [1, -1])).toThrow(RangeError);
  });
});
