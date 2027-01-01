// Strings of the waves Measure mode, kept out of the normal visit.
import { createT } from "./create";

export const wavesMeasure = {
  "tabs.label": "Measure panels",
  "tabs.instrument": "Instrument",
  "tabs.data": "Data",
  "tabs.graph": "Graph",

  "instrument.title": "Find the mass per metre",
  "instrument.intro":
    "A string {lengthM} m long is fixed at both ends. Set the tension, then find the frequency at which it resonates as harmonic {n}, using the frequency generator.",
  "instrument.tension": "Tension T (N)",
  "instrument.tensionSlider": "Tension slider",
  "instrument.limits": "Tension {minT} to {maxT} N on a force sensor that reads to 0.1 N.",
  "instrument.take": "Find the resonance",
  "instrument.last": "Reading {trial}: T = {tension} N, the string resonated at {frequency} Hz.",

  "task.stepsTitle": "What to do",
  "task.spread": "Take at least 8 tensions spread from about {minT} to {maxT} N.",
  "task.fit":
    "Fit a line to f² against T. Its slope is n² / (4L²μ), so μ = n² / (4L² × slope), with n the harmonic and L the length.",
  "task.origin":
    "The line should pass through the origin, apart from the error in reading the frequency.",
  "task.compare": "Reveal the true value and compare it with your μ.",

  "why.title": "Which values are shown and why",
  "why.shown":
    "You see the tension (force sensor, to 0.1 N), the length (tape, to 1 cm) and the resonance frequency from the generator, which has a reading error of about {sigma} Hz because the peak of a resonance is not sharp. You choose the length and the harmonic.",
  "why.hidden":
    "The string’s mass per metre is hidden until you reveal it: finding it is the task. The string is not shown vibrating, because the frequency formula would then give μ directly.",

  "settings.title": "Settings",
  "settings.length": "String length L (m)",
  "settings.lengthSlider": "Length slider",
  "settings.harmonic": "Harmonic n",
  "settings.harmonicSlider": "Harmonic slider",
  "settings.noise": "Frequency reading error",
  "settings.seed": "Reading set: {seed}",
  "settings.newSet": "New reading set",
  "settings.clears": "Changing these settings clears all readings.",

  "table.title": "Readings",
  "table.empty": "No readings yet.",
  "table.frequencySquared": "frequency squared (Hz²)",
  "table.delete": "Delete",
  "table.deleteTrial": "Delete reading {trial}",
  "table.clear": "Clear all",
  "table.download": "Download CSV",

  "fit.title": "Graph and fit",
  "fit.graph": "f² against T",
  "fit.run": "Fit a line",
  "fit.tableToggle": "View graph as table",
  "fit.axis.T": "T (N)",
  "fit.axis.f2": "f² (Hz²)",
  "fit.column.line": "Line (Hz²)",
  "fit.column.residual": "Residual (Hz²)",
  "fit.result":
    "Slope {slope} ± {slopeSe} Hz²/N, so μ = {n}² / (4 × {lengthM}² × slope) = {value} ± {uncertainty} kg/m.",
  "fit.rest": "Intercept {intercept} ± {interceptSe} Hz². R² = {r2}, from {count} readings.",
  "fit.problem.mismatched": "The two columns have different lengths.",
  "fit.problem.notFinite": "A reading is not a number.",
  "fit.problem.tooFewX": "Take readings at 3 or more different tensions to fit a line.",
  "fit.problem.noYVariation": "All the frequencies are the same, so no line can be judged.",
  "fit.problem.slope": "The fitted slope is not positive, so μ cannot be worked out.",

  "reveal.button": "Reveal the true value",
  "reveal.needsFit": "Fit a line first.",
  "reveal.title": "True value",
  "reveal.mu": "True mass per metre: μ = {value} kg/m.",
  "reveal.yours": "Your μ = {value} ± {uncertainty} kg/m is {percent}% {side} the true value.",
  "reveal.above": "above",
  "reveal.below": "below",
  "reveal.intercept": "Your intercept is {intercept} ± {interceptSe} Hz².",
  "reveal.originYes": "That is consistent with zero, as it should be for this string.",
  "reveal.originNo":
    "That differs from zero by more than two standard errors. Reading error adds a little to f², but the line should still pass close to the origin.",
  "reveal.why":
    "Why f² is proportional to T: the wave speed is √(T/μ), and a string fixed at both ends resonates when n half-wavelengths fit on it, so f = n v / 2L.",

  "csv.title": "PhysicsLab measurement data",
  "csv.task": "String and tension: find the mass per metre from f squared against T",
  "csv.seed": "Random seed: {seed}",
  "csv.noise.on": "Frequency generator: reading error sigma {sigma} Hz; rounded to {resolution} Hz",
  "csv.noise.off": "Frequency generator: reading error off; rounded to {resolution} Hz",
  "csv.sensor": "Force sensor: rounded to {resolution} N",
  "csv.column.trial": "trial",
  "csv.column.tension": "tension (N)",
  "csv.column.length": "length (m)",
  "csv.column.harmonic": "harmonic",
  "csv.column.frequency": "frequency (Hz)",
  "csv.column.frequencySquared": "frequency squared (Hz^2)",
} as const;

export const wavesMeasureT = createT("waves-measure", wavesMeasure);
