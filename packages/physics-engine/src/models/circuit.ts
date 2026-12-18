// A steady DC circuit: an ideal source and one or two ohmic resistors. See docs/validation/circuit.md. There is
// no time and no solver: every value is a pure function of its arguments.

export type CircuitLayout = "single" | "series" | "parallel";

export interface CircuitParams {
  layout: CircuitLayout;
  /** V: the source's terminal voltage, volts. Zero or more. */
  sourceVoltageV: number;
  /** R₁, ohms. Above zero. */
  resistor1Ohm: number;
  /** R₂, ohms. Above zero. Ignored for the single layout. */
  resistor2Ohm?: number;
}

export interface ResistorState {
  resistanceOhm: number;
  /** Voltage across this resistor, volts. */
  voltageV: number;
  /** Current through this resistor, amperes. */
  currentA: number;
  /** V I, watts. */
  powerW: number;
}

export interface CircuitSolution {
  /** R: the whole circuit as one resistor, ohms. */
  totalResistanceOhm: number;
  /** I leaving the source, amperes. */
  totalCurrentA: number;
  /** V I delivered by the source, watts. */
  powerW: number;
  /** One entry for the single layout, two otherwise. */
  resistors: ResistorState[];
}

function assertCircuit(p: CircuitParams): void {
  if (!(Number.isFinite(p.sourceVoltageV) && p.sourceVoltageV >= 0)) {
    throw new RangeError("sourceVoltageV must be zero or more");
  }
  if (!(Number.isFinite(p.resistor1Ohm) && p.resistor1Ohm > 0)) {
    throw new RangeError("resistor1Ohm must be positive");
  }
  if (p.layout !== "single") {
    const second = p.resistor2Ohm;
    if (second === undefined || !(Number.isFinite(second) && second > 0)) {
      throw new RangeError("resistor2Ohm must be positive");
    }
  }
}

function resistor(resistanceOhm: number, voltageV: number, currentA: number): ResistorState {
  return { resistanceOhm, voltageV, currentA, powerW: voltageV * currentA };
}

/** R of the whole circuit, ohms: R₁; R₁ + R₂; or R₁R₂ / (R₁ + R₂). */
export function circuitTotalResistanceOhm(p: CircuitParams): number {
  assertCircuit(p);
  if (p.layout === "single") return p.resistor1Ohm;
  const r2 = p.resistor2Ohm as number;
  return p.layout === "series" ? p.resistor1Ohm + r2 : (p.resistor1Ohm * r2) / (p.resistor1Ohm + r2);
}

export function solveCircuit(p: CircuitParams): CircuitSolution {
  const totalResistanceOhm = circuitTotalResistanceOhm(p);
  const v = p.sourceVoltageV;
  const totalCurrentA = v / totalResistanceOhm;
  const powerW = v * totalCurrentA;
  const r1 = p.resistor1Ohm;
  if (p.layout === "single") {
    return { totalResistanceOhm, totalCurrentA, powerW, resistors: [resistor(r1, v, totalCurrentA)] };
  }
  const r2 = p.resistor2Ohm as number;
  const resistors =
    p.layout === "series"
      ? [resistor(r1, totalCurrentA * r1, totalCurrentA), resistor(r2, totalCurrentA * r2, totalCurrentA)]
      : [resistor(r1, v, v / r1), resistor(r2, v, v / r2)];
  return { totalResistanceOhm, totalCurrentA, powerW, resistors };
}

/** The total current at each source voltage, amperes: the points of a V against I graph. Same circuit, new V. */
export function circuitSweepCurrentA(p: CircuitParams, voltagesV: ArrayLike<number>): Float64Array {
  const resistanceOhm = circuitTotalResistanceOhm({ ...p, sourceVoltageV: 0 });
  const currentA = new Float64Array(voltagesV.length);
  for (let i = 0; i < voltagesV.length; i++) {
    const v = voltagesV[i] as number;
    if (!(Number.isFinite(v) && v >= 0)) throw new RangeError("every voltage must be zero or more");
    currentA[i] = v / resistanceOhm;
  }
  return currentA;
}
