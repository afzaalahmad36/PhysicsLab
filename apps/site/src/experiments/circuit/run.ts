// One circuit, solved. It is static: no time, no playback. The graph is the sweep of the source voltage
// (docs/validation/circuit.md).
import {
  circuitSweepCurrentA,
  solveCircuit,
  type CircuitParams,
  type CircuitSolution,
} from "@physicslab/physics-engine";
import { SWEEP_VOLTAGES_V, type Mode, type Params } from "./definition";

export interface CircuitRun {
  circuit: CircuitParams;
  solution: CircuitSolution;
  /** The graph: the total current at each source voltage, amperes (x), and that voltage, volts (y). */
  sweepCurrentA: Float64Array;
  sweepVoltageV: Float64Array;
}

export function circuitOf(params: Params, mode: Mode): CircuitParams {
  return {
    layout: mode,
    sourceVoltageV: params.sourceVoltageV,
    resistor1Ohm: params.resistor1Ohm,
    resistor2Ohm: params.resistor2Ohm,
  };
}

export function runCircuit(params: Params, mode: Mode): CircuitRun {
  const circuit = circuitOf(params, mode);
  const sweepVoltageV = Float64Array.from(SWEEP_VOLTAGES_V);
  return {
    circuit,
    solution: solveCircuit(circuit),
    sweepCurrentA: circuitSweepCurrentA(circuit, sweepVoltageV),
    sweepVoltageV,
  };
}
