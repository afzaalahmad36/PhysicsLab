// Strings of the circuit Measure mode, kept out of the normal visit.
import { createT } from "./create";

export const circuitMeasure = {
  "tabs.label": "Measure panels",
  "tabs.instrument": "Meters",
  "tabs.data": "Data",
  "tabs.graph": "Graph",

  "instrument.title": "Find the resistance",
  "instrument.intro":
    "A source is joined to one resistor. Its resistance is hidden. Choose the source voltage, then read the voltmeter across the resistor and the ammeter in the circuit.",
  "instrument.voltage": "Source voltage (V)",
  "instrument.voltageSlider": "Source voltage slider",
  "instrument.limits": "From 0.5 V to 12 V, in steps of 0.5 V.",
  "instrument.take": "Read the meters",
  "instrument.last": "Reading {trial}: voltmeter {v} V, ammeter {i} mA.",

  "task.stepsTitle": "What to do",
  "task.spread":
    "Read at several different voltages, from low to high. Read some of them more than once.",
  "task.fit":
    "Fit a line to the current I against the voltage V. By Ohm’s law I = V/R, so the slope is 1/R.",
  "task.origin": "The line should pass through the origin, apart from the errors in reading the meters.",
  "task.compare": "Reveal the true value and compare it with your R.",

  "why.title": "Which values are shown and why",
  "why.shown":
    "The voltmeter reads to 0.01 V with an error of about {sigmaV} V. The ammeter reads to 1 mA, with an error of about {sigmaA} mA plus {fraction}% of the current. A small current is read less well, so a high voltage gives a better value.",
  "why.hidden":
    "The resistance is hidden until you reveal it: finding it is the task. The diagram and the lab’s results are not shown, because they would give R directly.",

  "settings.title": "Settings",
  "settings.noise": "Meter reading error",
  "settings.seed": "Reading set: {seed}",
  "settings.newSet": "New reading set",
  "settings.clears": "A new reading set clears all readings.",

  "table.title": "Readings",
  "table.empty": "No readings yet.",
  "table.set": "set V (V)",
  "table.voltage": "voltmeter V (V)",
  "table.current": "ammeter I (mA)",
  "table.delete": "Delete",
  "table.deleteTrial": "Delete reading {trial}",
  "table.clear": "Clear all",
  "table.download": "Download CSV",

  "fit.title": "Graph and fit",
  "fit.graph": "I against V",
  "fit.run": "Fit a line",
  "fit.tableToggle": "View graph as table",
  "fit.axis.voltage": "V (V)",
  "fit.axis.current": "I (mA)",
  "fit.column.line": "Line (mA)",
  "fit.column.residual": "Residual (mA)",
  "fit.result": "Slope = 1/R: R = {value} ± {uncertainty} Ω.",
  "fit.rest": "Intercept {intercept} ± {interceptSe} mA. R² = {r2}, from {count} readings.",
  "fit.problem.mismatched": "The two columns have different lengths.",
  "fit.problem.notFinite": "A reading is not a number.",
  "fit.problem.tooFewX": "Read at 3 or more different voltages to fit a line.",
  "fit.problem.noYVariation": "All the currents are the same, so no line can be judged.",
  "fit.problem.slope": "The fitted slope is not positive, so R cannot be worked out.",

  "reveal.button": "Reveal the true value",
  "reveal.needsFit": "Fit a line first.",
  "reveal.title": "True value",
  "reveal.resistance": "True resistance: R = {value} Ω.",
  "reveal.yours": "Your R = {value} ± {uncertainty} Ω is {percent}% {side} the true value.",
  "reveal.above": "above",
  "reveal.below": "below",
  "reveal.intercept": "Your intercept is {intercept} ± {interceptSe} mA.",
  "reveal.originYes": "That is consistent with zero, as it should be for an ohmic resistor.",
  "reveal.originNo":
    "That differs from zero by more than two standard errors. A resistor that obeys Ohm’s law gives no current at 0 V.",
  "reveal.why":
    "Why the slope is 1/R: Ohm’s law gives I = V/R, a straight line through the origin whose slope is 1/R.",

  "csv.title": "PhysicsLab measurement data",
  "csv.task": "Circuit: find the resistance from the current against the voltage",
  "csv.seed": "Random seed: {seed}",
  "csv.noise.on":
    "Voltmeter: reading error sigma {sigmaV} V, rounded to 0.01 V. Ammeter: reading error sigma {sigmaA} mA plus {fraction}% of the current, rounded to 1 mA",
  "csv.noise.off": "Meters: reading error off; voltmeter rounded to 0.01 V, ammeter to 1 mA",
  "csv.column.trial": "trial",
  "csv.column.set": "set V (V)",
  "csv.column.voltage": "voltmeter V (V)",
  "csv.column.current": "ammeter I (mA)",
} as const;

export const circuitMeasureT = createT("circuit-measure", circuitMeasure);
