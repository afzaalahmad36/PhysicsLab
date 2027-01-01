// Strings of the spring-mass Measure mode, kept out of the normal visit.
import { createT } from "./create";

export const springMassMeasure = {
  "tabs.label": "Measure panels",
  "tabs.instrument": "Instrument",
  "tabs.data": "Data",
  "tabs.graph": "Graph",

  "instrument.title": "Find k",
  "instrument.intro":
    "Choose a mass and a starting displacement, then time several oscillations together with the stopwatch.",
  "instrument.mass": "Mass m (kg)",
  "instrument.massSlider": "Mass slider",
  "instrument.amplitude": "Starting displacement (m)",
  "instrument.amplitudeSlider": "Displacement slider",
  "instrument.oscillations": "Oscillations to time (N)",
  "instrument.oscillationsSlider": "Oscillations slider",
  "instrument.limits":
    "Mass {minM} to {maxM} kg on a 1 g balance. Displacement {minA} to {maxA} m. N {minN} to {maxN}.",
  "instrument.take": "Time {n} oscillations",
  "instrument.last": "Reading {trial}: m = {mass} kg, {n} oscillations took {total} s.",

  "task.stepsTitle": "What to do",
  "task.spread": "Time at least 8 masses spread from about {minM} to {maxM} kg.",
  "task.fit": "Fit a line to T² against m. Its slope is 4π²/k, so k = 4π² / slope.",
  "task.originSpring":
    "This spring has a mass of its own, so the fitted line need not pass through the origin. Do not force it to.",
  "task.originNone":
    "This spring has no mass, so the line should pass through the origin, apart from timing error.",
  "task.compare": "Reveal the true values and compare them with your k and with the intercept.",

  "why.title": "Which values are shown and why",
  "why.shown":
    "You see the mass (balance, to 1 g) and the total time (stopwatch, with a reaction error of about {sigma} s on the whole timing). You choose the displacement and N.",
  "why.hidden":
    "k, the true period and the spring’s own mass are hidden until you reveal them: finding k is the task. The block is not shown moving, because watching it would let you time it without error.",

  "settings.title": "Settings",
  "settings.noise": "Timing error (reaction time)",
  "settings.springMass": "Spring has mass",
  "settings.seed": "Reading set: {seed}",
  "settings.newSet": "New reading set",
  "settings.clears": "Changing these settings clears all readings.",

  "table.title": "Readings",
  "table.empty": "No readings yet.",
  "table.periodSquared": "period squared (s²)",
  "table.delete": "Delete",
  "table.deleteTrial": "Delete reading {trial}",
  "table.clear": "Clear all",
  "table.download": "Download CSV",

  "fit.title": "Graph and fit",
  "fit.graph": "T² against m",
  "fit.run": "Fit a line",
  "fit.tableToggle": "View graph as table",
  "fit.axis.m": "m (kg)",
  "fit.axis.T2": "T² (s²)",
  "fit.column.line": "Line (s²)",
  "fit.column.residual": "Residual (s²)",
  "fit.result": "Slope {slope} ± {slopeSe} s²/kg, so k = 4π² / slope = {value} ± {uncertainty} N/m.",
  "fit.rest": "Intercept {intercept} ± {interceptSe} s². R² = {r2}, from {n} readings.",
  "fit.problem.mismatched": "The two columns have different lengths.",
  "fit.problem.notFinite": "A reading is not a number.",
  "fit.problem.tooFewX": "Take readings at 3 or more different masses to fit a line.",
  "fit.problem.noYVariation": "All the periods are the same, so no line can be judged.",
  "fit.problem.slope": "The fitted slope is not positive, so k cannot be worked out.",

  "reveal.button": "Reveal true values",
  "reveal.needsFit": "Fit a line first.",
  "reveal.title": "True values",
  "reveal.k": "True stiffness: k = {value} N/m.",
  "reveal.springMass": "True mass of the spring: mₛ = {value} kg.",
  "reveal.yours": "Your k = {value} ± {uncertainty} N/m is {percent}% {side} the true value.",
  "reveal.above": "above",
  "reveal.below": "below",
  "reveal.intercept": "Your intercept is {intercept} ± {interceptSe} s².",
  "reveal.mass":
    "With your k it implies a spring mass mₛ = 3k × intercept / 4π² = {mass} ± {massSe} kg.",
  "reveal.massUnknown":
    "The spring’s mass cannot be determined from this data: the uncertainty of 3k × intercept / 4π² is larger than its value. More readings, small masses and a larger N pin the intercept down better.",
  "reveal.why":
    "Why the line misses the origin: the coils move too, and for a light spring this acts like about a third of the spring’s mass added to the block, so T² would not reach zero at m = 0.",
  "reveal.whyNone":
    "With a massless spring T² is proportional to m, so an intercept away from zero comes from timing error.",

  "csv.title": "PhysicsLab measurement data",
  "csv.task": "Spring and mass: find k from T squared against m",
  "csv.seed": "Random seed: {seed}",
  "csv.noise.on": "Stopwatch: timing error sigma {sigma} s; rounded to {resolution} s",
  "csv.noise.off": "Stopwatch: timing error off; rounded to {resolution} s",
  "csv.balance": "Balance: rounded to {resolution} kg",
  "csv.spring.on": "Spring has mass: yes",
  "csv.spring.off": "Spring has mass: no",
  "csv.column.trial": "trial",
  "csv.column.mass": "mass (kg)",
  "csv.column.amplitude": "amplitude (m)",
  "csv.column.oscillations": "oscillations",
  "csv.column.total": "total time (s)",
  "csv.column.period": "period (s)",
  "csv.column.periodSquared": "period squared (s^2)",
} as const;

export const springMassMeasureT = createT("spring-mass-measure", springMassMeasure);
