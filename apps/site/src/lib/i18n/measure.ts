// Strings of Measure mode. Imported only by the Measure chunk, which is loaded on demand.
import { createT } from "./index";

const catalog = {
  "settings.title": "Settings",
  "settings.noise": "Timing error (like a real stopwatch)",
  "settings.mystery": "Mystery gravity: g is unknown",
  "settings.seed": "Reading set number {seed}",
  "settings.newSet": "New reading set",
  "settings.clears": "Changing a setting starts a new, empty table.",

  "instrument.title": "Instruments",
  "instrument.g": "A ball is launched horizontally from the height you choose. Time its fall.",
  "instrument.speed":
    "A ball is launched horizontally at an unknown speed. Time its flight and measure how far it lands.",

  "task.legend": "Task",
  "task.g": "Find g",
  "task.speed": "Find the launch speed",
  "task.stepsTitle": "What to do",
  "task.repeat":
    "Choose a height and take at least 3 readings there. One reading is a poor guide: about 1 time in 20 it is wrong by more than {twoSigma} s.",
  "task.spread": "Do the same at 5 or more heights, spread widely between {min} and {max} m.",
  "task.fit.g": "Press \"Fit a line\". The slope of t² against h is 2 / g.",
  "task.fit.speed": "Press \"Fit a line\". The slope of t against R is 1 / u.",
  "task.compare": "Reveal the true value. Is it within your uncertainty?",
  "why.title": "Which values are shown and why",
  "why.shown":
    "Shown: the height, which you choose; your stopwatch time, which has a random error of about {sigma} s when timing error is on; and the range from the tape, to the nearest {tape} m.",
  "why.hidden.g":
    "Hidden: g, which you are finding; the true time of each fall, which would give g at once; and the launch speed, because with it the range would give the true time.",
  "why.hidden.speed":
    "Hidden: the launch speed, which you are finding; the true time of each flight; and g when mystery gravity is on, because with a known g one tape reading would give the speed without any timing.",
  "instrument.height": "Launch height h (m)",
  "instrument.slider": "Launch height slider",
  "instrument.limits": "Choose a height from {min} to {max} m.",
  "instrument.take": "Take reading",
  "instrument.last": "Trial {trial}: height {height} m, time {time} s, range {range} m.",
  "instrument.hidden": "The true values stay hidden until you have fitted a line and chosen to reveal them.",

  "table.title": "Your readings",
  "table.empty": "No readings yet.",
  "table.delete": "Delete",
  "table.deleteTrial": "Delete trial {trial}",
  "table.clear": "Clear all",
  "table.download": "Download CSV",

  "repeats.title": "Repeated readings at each height",
  "repeats.n": "readings",
  "repeats.mean": "mean t (s)",
  "repeats.sd": "standard deviation (s)",
  "repeats.se": "standard error (s)",
  "repeats.halfRange": "half-range (s)",
  "repeats.none": "needs 2",

  "fit.title": "Graph and fit",
  "fit.graph.g": "t² against h",
  "fit.graph.speed": "t against R",
  "fit.axis.h": "h (m)",
  "fit.axis.R": "R (m)",
  "fit.axis.t": "t (s)",
  "fit.axis.t2": "t² (s²)",
  "fit.legend.points": "circles: your readings",
  "fit.legend.line": "line: best fit",
  "fit.tableToggle": "View graph as table",
  "fit.column.line": "line",
  "fit.column.residual": "difference",
  "fit.run": "Fit a line",
  "fit.g": "Slope {slope} ± {slopeSe} s²/m, g = {value} ± {uncertainty} m/s²",
  "fit.speed": "Slope {slope} ± {slopeSe} s/m, u = {value} ± {uncertainty} m/s",
  "fit.rest.g": "Intercept {intercept} ± {interceptSe} s², R² = {r2}, {n} readings.",
  "fit.rest.speed": "Intercept {intercept} ± {interceptSe} s, R² = {r2}, {n} readings.",
  "fit.problem.tooFewX": "Take readings at 3 or more different heights to fit a line.",
  "fit.problem.noYVariation": "All your times are equal, so a line cannot be judged. Take more readings.",
  "fit.problem.notFinite": "A reading is not a usable number. Delete it and try again.",
  "fit.problem.mismatched": "The readings are incomplete. Clear the table and try again.",
  "fit.problem.slope": "The slope is not positive, so no value can be found. Take more readings.",

  "reveal.button": "Reveal true values",
  "reveal.needsFit": "Fit a line first.",
  "reveal.title": "True values",
  "reveal.g": "True gravity: g = {value} m/s².",
  "reveal.speed": "True launch speed: u = {value} m/s.",
  "reveal.trueTime": "true t (s)",
  "reveal.trueRange": "true R (m)",

  "tabs.label": "Measurement panels",
  "tabs.instrument": "Instrument",
  "tabs.data": "Data",
  "tabs.graph": "Graph",

  "csv.title": "PhysicsLab measurement data",
  "csv.task.g": "task: find g",
  "csv.task.speed": "task: find the launch speed",
  "csv.seed": "seed: {seed}",
  "csv.noise.on": "stopwatch noise: on (sigma {sigma} s, resolution {resolution} s)",
  "csv.noise.off": "stopwatch noise: off (resolution {resolution} s)",
  "csv.tape": "tape resolution: {resolution} m",
  "csv.mystery.on": "mystery g: on",
  "csv.mystery.off": "mystery g: off",
  "csv.column.trial": "trial",
  "csv.column.height": "launch height h (m)",
  "csv.column.time": "time t (s)",
  "csv.column.timeSquared": "time squared t^2 (s^2)",
  "csv.column.range": "range R (m)",
};

export type MeasureKey = keyof typeof catalog;
export const measureT = createT("measure", catalog);
