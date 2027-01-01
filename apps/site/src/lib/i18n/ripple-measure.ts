// Strings of the ripple tank Measure mode, kept out of the normal visit.
import { createT } from "./create";

export const rippleMeasure = {
  "tabs.label": "Measure panels",
  "tabs.instrument": "Instrument",
  "tabs.data": "Data",
  "tabs.graph": "Graph",

  "instrument.title": "Find the wavelength",
  "instrument.intro":
    "Two sources {d} cm apart vibrate in step. A measuring line runs {L} cm in front of them. Choose an antinodal line by its order m, and read where it crosses the measuring line.",
  "instrument.order": "Order m",
  "instrument.orderSlider": "Order slider",
  "instrument.limits":
    "m = 0 is the middle line. Positive m is on source 2’s side. The measuring line reaches {reach} cm each way.",
  "instrument.take": "Read the position",
  "instrument.last": "Reading {trial}: line m = {order} crosses at x = {x} cm.",
  "instrument.none": "No line of order {order} crosses the measuring line.",

  "task.stepsTitle": "What to do",
  "task.spread": "Read as many lines as you can, on both sides of the middle. Read some of them more than once.",
  "task.fit":
    "Fit a line to Δ against m. Δ is the path difference, the distance from source 1 minus the distance from source 2. Its slope is the wavelength λ.",
  "task.origin": "The line should pass through the origin, apart from the error in reading the positions.",
  "task.compare": "Reveal the true value and compare it with your λ.",

  "why.title": "Which values are shown and why",
  "why.shown":
    "You see where a line crosses the measuring line (tape, to 1 mm), with a reading error of about {sigma} mm because a line has some width. The distances r₁ and r₂ from the sources are worked out from that position, d and L. You choose d and L.",
  "why.hidden":
    "The wavelength is hidden until you reveal it: finding it is the task. The water and the pattern are not shown, because crest spacing would give λ directly.",

  "settings.title": "Settings",
  "settings.separation": "Distance between sources d (cm)",
  "settings.separationSlider": "Source distance slider",
  "settings.distance": "Distance to measuring line L (cm)",
  "settings.distanceSlider": "Line distance slider",
  "settings.noise": "Position reading error",
  "settings.seed": "Reading set: {seed}",
  "settings.newSet": "New reading set",
  "settings.clears": "Changing these settings clears all readings.",

  "table.title": "Readings",
  "table.empty": "No readings yet.",
  "table.order": "order m",
  "table.x": "position x (cm)",
  "table.r1": "r₁ (cm)",
  "table.r2": "r₂ (cm)",
  "table.pathDifference": "path difference Δ (cm)",
  "table.delete": "Delete",
  "table.deleteTrial": "Delete reading {trial}",
  "table.clear": "Clear all",
  "table.download": "Download CSV",

  "fit.title": "Graph and fit",
  "fit.graph": "Δ against m",
  "fit.run": "Fit a line",
  "fit.tableToggle": "View graph as table",
  "fit.axis.m": "m",
  "fit.axis.delta": "Δ (cm)",
  "fit.column.line": "Line (cm)",
  "fit.column.residual": "Residual (cm)",
  "fit.result": "Slope = wavelength: λ = {value} ± {uncertainty} cm.",
  "fit.rest": "Intercept {intercept} ± {interceptSe} cm. R² = {r2}, from {count} readings.",
  "fit.problem.mismatched": "The two columns have different lengths.",
  "fit.problem.notFinite": "A reading is not a number.",
  "fit.problem.tooFewX": "Read 3 or more different orders to fit a line.",
  "fit.problem.noYVariation": "All the path differences are the same, so no line can be judged.",
  "fit.problem.slope": "The fitted slope is not positive, so λ cannot be worked out.",

  "reveal.button": "Reveal the true value",
  "reveal.needsFit": "Fit a line first.",
  "reveal.title": "True value",
  "reveal.lambda": "True wavelength: λ = {value} cm.",
  "reveal.yours": "Your λ = {value} ± {uncertainty} cm is {percent}% {side} the true value.",
  "reveal.above": "above",
  "reveal.below": "below",
  "reveal.intercept": "Your intercept is {intercept} ± {interceptSe} cm.",
  "reveal.originYes": "That is consistent with zero, as it should be for sources in step.",
  "reveal.originNo":
    "That differs from zero by more than two standard errors. Check that the orders are counted from the middle line.",
  "reveal.why":
    "Why Δ = mλ: on an antinodal line the two waves arrive in step, so the two paths differ by a whole number of wavelengths.",

  "csv.title": "PhysicsLab measurement data",
  "csv.task": "Ripple tank: find the wavelength from the path difference against the order",
  "csv.seed": "Random seed: {seed}",
  "csv.noise.on": "Tape: reading error sigma {sigma} mm; rounded to {resolution} mm",
  "csv.noise.off": "Tape: reading error off; rounded to {resolution} mm",
  "csv.column.trial": "trial",
  "csv.column.order": "order m",
  "csv.column.separation": "d (cm)",
  "csv.column.distance": "L (cm)",
  "csv.column.x": "x (cm)",
  "csv.column.r1": "r1 (cm)",
  "csv.column.r2": "r2 (cm)",
  "csv.column.pathDifference": "path difference (cm)",
} as const;

export const rippleMeasureT = createT("ripple-measure", rippleMeasure);
