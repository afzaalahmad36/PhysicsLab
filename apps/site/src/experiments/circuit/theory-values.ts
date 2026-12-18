// Every computed number on the circuit theory page comes from here, and from the engine.
import { solveCircuit } from "@physicslab/physics-engine";
import { formatNumber } from "../../lib/format";

/**
 * Chosen so that it gives away neither a prediction (the questions use 6 V, 20 Ω and 30 Ω) nor a hidden value
 * of Measure mode (its resistances are multiples of 5 Ω, and neither of these is).
 */
export const WORKED_EXAMPLE = { sourceVoltageV: 9, resistor1Ohm: 47, resistor2Ohm: 68 };

/** Unrounded values in SI units: amperes, volts, ohms, watts. */
export function workedExampleNumbers() {
  const { sourceVoltageV, resistor1Ohm, resistor2Ohm } = WORKED_EXAMPLE;
  const single = solveCircuit({ layout: "single", sourceVoltageV, resistor1Ohm });
  const series = solveCircuit({ layout: "series", sourceVoltageV, resistor1Ohm, resistor2Ohm });
  const parallel = solveCircuit({ layout: "parallel", sourceVoltageV, resistor1Ohm, resistor2Ohm });
  const [s1, s2] = series.resistors;
  const [p1, p2] = parallel.resistors;
  return {
    singleCurrent: single.totalCurrentA,
    singlePower: single.powerW,
    seriesTotal: series.totalResistanceOhm,
    seriesCurrent: series.totalCurrentA,
    voltageOne: s1?.voltageV ?? Number.NaN,
    voltageTwo: s2?.voltageV ?? Number.NaN,
    powerOne: s1?.powerW ?? Number.NaN,
    powerTwo: s2?.powerW ?? Number.NaN,
    seriesPower: series.powerW,
    parallelTotal: parallel.totalResistanceOhm,
    parallelCurrent: parallel.totalCurrentA,
    currentOne: p1?.currentA ?? Number.NaN,
    currentTwo: p2?.currentA ?? Number.NaN,
    parallelPower: parallel.powerW,
  };
}

const DECIMALS: Record<keyof ReturnType<typeof workedExampleNumbers>, number> = {
  singleCurrent: 3,
  singlePower: 2,
  seriesTotal: 0,
  seriesCurrent: 4,
  voltageOne: 2,
  voltageTwo: 2,
  powerOne: 3,
  powerTwo: 3,
  seriesPower: 3,
  parallelTotal: 2,
  parallelCurrent: 3,
  currentOne: 3,
  currentTwo: 3,
  parallelPower: 2,
};

/** The `{{name}}` placeholders of the page. */
export function circuitTheoryValues(): Record<string, string> {
  const { sourceVoltageV, resistor1Ohm, resistor2Ohm } = WORKED_EXAMPLE;
  return {
    voltage: String(sourceVoltageV),
    resistanceOne: String(resistor1Ohm),
    resistanceTwo: String(resistor2Ohm),
    ...Object.fromEntries(
      Object.entries(workedExampleNumbers()).map(([name, value]) => [
        name,
        formatNumber(value, DECIMALS[name as keyof typeof DECIMALS]),
      ]),
    ),
  };
}
