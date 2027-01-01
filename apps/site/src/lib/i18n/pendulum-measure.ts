// Strings of the pendulum Measure mode, kept out of the normal visit.
import { createT } from "./create";

export const pendulumMeasure = {
  "tabs.label": "Measure panels",
  "tabs.instrument": "Instrument",
  "tabs.data": "Data",
  "tabs.graph": "Graph",

  "instrument.title": "Find g",
  "instrument.intro":
    "Set the length and the amplitude, then time several oscillations together with the stopwatch.",
  "instrument.length": "Length L (m)",
  "instrument.lengthSlider": "Length slider",
  "instrument.amplitude": "Amplitude θ₀ (degrees)",
  "instrument.amplitudeSlider": "Amplitude slider",
  "instrument.amplitudeFixed":
    "The amplitude is fixed while this set has readings. To change it, use “Repeat at another amplitude” or “Clear all”.",
  "instrument.oscillations": "Oscillations to time (N)",
  "instrument.oscillationsSlider": "Oscillations slider",
  "instrument.limits":
    "Length {minL} to {maxL} m on a 1 mm ruler. Amplitude {minA}° to {maxA}°. N {minN} to {maxN}.",
  "instrument.take": "Time {n} oscillations",
  "instrument.last": "Reading {trial}: L = {length} m, {n} oscillations took {total} s.",

  "task.stepsTitle": "What to do",
  "task.spread":
    "Time at least 8 lengths spread from about {minL} to {maxL} m. Lengths that are short or close together make the rounding error large.",
  "task.amplitude": "Keep the amplitude the same for all the lengths in one set.",
  "task.fit": "Fit a line to T² against L. Its slope is 4π²/g, so g = 4π² / slope.",
  "task.compare":
    "Choose “Repeat at another amplitude”, time the lengths again and compare the two slopes.",

  "why.title": "Which values are shown and why",
  "why.shown":
    "You see the length (ruler, to 1 mm) and the total time (stopwatch, with a reaction error of about {sigma} s on the whole timing). You choose the amplitude and N.",
  "why.hidden":
    "g and the true period are hidden until you reveal them: finding g is the task. The pendulum is not shown swinging, because watching it would let you time it without error.",

  "settings.title": "Settings",
  "settings.noise": "Timing error (reaction time)",
  "settings.mystery": "Mystery gravity",
  "settings.seed": "Reading set: {seed}",
  "settings.newSet": "New reading set",
  "settings.clears": "Changing these settings clears all readings.",

  "table.title": "Readings at θ₀ = {amplitude}°",
  "table.empty": "No readings yet.",
  "table.periodSquared": "period squared (s²)",
  "table.previous":
    "The previous set ({n} readings at θ₀ = {amplitude}°) stays in the graph and in the CSV file.",
  "table.delete": "Delete",
  "table.deleteTrial": "Delete reading {trial}",
  "table.clear": "Clear all",
  "table.download": "Download CSV",

  "fit.title": "Graph and fit",
  "fit.graph": "T² against L",
  "fit.run": "Fit a line",
  "fit.tableToggle": "View graph as table",
  "fit.axis.L": "L (m)",
  "fit.axis.T2": "T² (s²)",
  "fit.column.amplitude": "θ₀ (degrees)",
  "fit.column.line": "Line (s²)",
  "fit.column.residual": "Residual (s²)",
  "fit.result":
    "At θ₀ = {amplitude}°: slope {slope} ± {slopeSe} s²/m, so g = 4π² / slope = {value} ± {uncertainty} m/s².",
  "fit.rest": "Intercept {intercept} ± {interceptSe} s². R² = {r2}, from {n} readings.",
  "fit.previous":
    "Previous set, θ₀ = {amplitude}°: slope {slope} ± {slopeSe} s²/m, g = {value} ± {uncertainty} m/s².",
  "fit.legend.current": "This set, θ₀ = {amplitude}°: filled points, solid line",
  "fit.legend.previous": "Previous set, θ₀ = {amplitude}°: hollow points, dashed line",
  "fit.repeat": "Repeat at another amplitude",
  "fit.problem.mismatched": "The two columns have different lengths.",
  "fit.problem.notFinite": "A reading is not a number.",
  "fit.problem.tooFewX": "Take readings at 3 or more different lengths to fit a line.",
  "fit.problem.noYVariation": "All the periods are the same, so no line can be judged.",
  "fit.problem.slope": "The fitted slope is not positive, so g cannot be worked out.",

  "reveal.button": "Reveal true values",
  "reveal.needsFit": "Fit a line first.",
  "reveal.title": "True values",
  "reveal.g": "True gravity: g = {value} m/s².",
  "reveal.set": "At θ₀ = {amplitude}° your g = {value} ± {uncertainty} m/s² is {percent}% {side} the true value.",
  "reveal.above": "above",
  "reveal.below": "below",
  "reveal.modelWrong":
    "At {amplitude}° the true value is outside your uncertainty: the error bar is precise but the model is wrong.",
  "reveal.why":
    "A larger swing takes longer than 2π√(L/g), so the slope of T² against L rises and the g worked out from it comes out low: at {amplitude}° the period is {longer}% longer and g is {low}% low.",

  "csv.title": "PhysicsLab measurement data",
  "csv.task": "Pendulum: find g from T squared against L",
  "csv.seed": "Random seed: {seed}",
  "csv.noise.on":
    "Stopwatch: normal reaction error with sigma {sigma} s, applied once to the whole timing; rounded to {resolution} s",
  "csv.noise.off": "Stopwatch: timing error off; rounded to {resolution} s",
  "csv.ruler": "Ruler: rounded to {resolution} m",
  "csv.mystery.on": "Mystery gravity: on",
  "csv.mystery.off": "Mystery gravity: off",
  "csv.column.trial": "trial",
  "csv.column.length": "length (m)",
  "csv.column.amplitude": "amplitude (degrees)",
  "csv.column.oscillations": "oscillations",
  "csv.column.total": "total time (s)",
  "csv.column.period": "period (s)",
  "csv.column.periodSquared": "period squared (s^2)",
} as const;

export const measureT = createT("pendulum-measure", pendulumMeasure);
