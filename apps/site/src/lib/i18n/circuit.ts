// The circuit lab's strings, with the shared ones.
import { common } from "./common";
import { createT } from "./create";

export const circuit = {
  ...common,
  "circuit.title": "Ohm's law and circuits",
  "mode.single": "One resistor",
  "mode.series": "In series",
  "mode.parallel": "In parallel",
  "mode.measure": "Measure",
  "param.sourceVoltageV": "Source voltage (V)",
  "param.resistor1Ohm": "Resistor R₁ (Ω)",
  "param.resistor2Ohm": "Resistor R₂ (Ω)",
  "controls.graphHelp": "Tap the graph to set the source voltage.",
  "unit.volts": "{value} V",
  "unit.amperes": "{value} A",
  "unit.milliamperes": "{value} mA",
  "unit.ohms": "{value} Ω",
  "unit.watts": "{value} W",
  "unit.milliwatts": "{value} mW",
  "scene.source": "{value}",
  "scene.resistor": "R{n} {value}",
  "scene.labelSingle":
    "Circuit diagram: a source of {voltage} joined to one resistor of {r1}. The current is {current}.",
  "scene.labelSeries":
    "Circuit diagram: a source of {voltage} joined to two resistors in series, {r1} and {r2}. The current is {current} through both.",
  "scene.labelParallel":
    "Circuit diagram: a source of {voltage} joined to two resistors in parallel, {r1} and {r2}. The currents are {i1} and {i2}.",
  "scene.lockedSingle": "Circuit diagram: a source of {voltage} joined to one resistor of {r1}.",
  "scene.lockedSeries":
    "Circuit diagram: a source of {voltage} joined to two resistors in series, {r1} and {r2}.",
  "scene.lockedParallel":
    "Circuit diagram: a source of {voltage} joined to two resistors in parallel, {r1} and {r2}.",
  "prediction.start": "Start a prediction",
  "prediction.locked": "Make your prediction first. The results are hidden until then.",
  "results.resistance": "Total resistance",
  "results.current": "Current",
  "results.power": "Power",
  "results.off": "The source is at 0 V, so no current flows and no power is used.",
  "results.single":
    "The source's {voltage} is across the resistor of {r1}. By Ohm's law the current is I = V/R = {current}. The resistor turns {power} of electrical energy into heat every second.",
  "results.series":
    "In series the same current, {current}, passes through both resistors. The total resistance is {total}, the sum of {r1} and {r2}. The source's {voltage} is shared: {v1} across R₁ and {v2} across R₂. The power is {power}.",
  "results.parallel":
    "In parallel both resistors have the whole {voltage}. They carry {i1} and {i2}, which add up to {current}. The total resistance is {total}, less than either resistor. The power is {power}.",
  "results.slope":
    "The graph is a straight line through the origin: the voltage is proportional to the current. Its slope is the total resistance, {total}.",
  "table.resistor": "Resistor",
  "table.r": "R (Ω)",
  "table.v": "V (V)",
  "table.i": "I (A)",
  "table.p": "P (W)",
  "table.perResistor": "Each resistor",
  "graph.vi": "Source voltage against current",
  "graph.axis.current": "I (A)",
  "graph.axis.voltage": "V (V)",
} as const;

export const circuitT = createT("circuit", circuit);
