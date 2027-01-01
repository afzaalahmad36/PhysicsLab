// The spring-mass lab's strings, with the shared ones.
import { common } from "./common";
import { createT } from "./create";

export const springMass = {
  ...common,
  "springMass.title": "Mass on a spring",
  "mode.advanced": "Advanced",
  "mode.measure": "Measure",
  "prediction.start": "Start a prediction",
  "prediction.locked": "Make your prediction first. The results are hidden until then.",
  "graph.press": "Press Play to see the graph.",
  "controls.fixedDamped":
    "Stiffness {stiffnessNPerM} N/m, damping {dampingKgPerS} kg/s, {periods} periods.",
  "param.massKg": "Mass (kg)",
  "param.stiffnessNPerM": "Spring stiffness (N/m)",
  "param.amplitudeM": "Starting displacement (m)",
  "param.dampingKgPerS": "Damping (kg/s)",
  "param.periods": "Run length (undamped periods)",
  "param.dtMs": "Time step (ms)",
  "controls.fixed": "Stiffness {stiffnessNPerM} N/m, no damping, {periods} periods.",
  "controls.solver": "Solver",
  "controls.velocity": "Show velocity arrow",
  "controls.stepRaised":
    "Step used: {used} ms, raised from {chosen} ms to keep long runs fast.",
  "solver.rk4": "RK4",
  "solver.semiImplicitEuler": "Semi-implicit Euler",
  "solver.euler": "Explicit Euler",
  "solver.analytical": "Exact formula",
  "scene.label":
    "A {massKg} kg block on a spring of stiffness {stiffnessNPerM} N/m, released {amplitudeM} m from equilibrium.",
  "scene.spring": "m = {massKg} kg, k = {stiffnessNPerM} N/m",
  "scene.x": "x = {xM} m",
  "playback.state": "t = {timeS} s. x = {xM} m, v = {vMps} m/s.",
  "results.period": "Period",
  "results.frequency": "Frequency",
  "results.damping": "Damping",
  "results.noOscillation": "No oscillation",
  "results.longer": "Longer than this run",
  "unit.hertz": "{value} Hz",
  "results.sentence": "Period {period}, frequency {frequency}.",
  "results.sentenceNone": "No oscillation, so there is no period.",
  "results.sentenceLonger": "The period is longer than this run.",
  "regime.undamped": "None",
  "regime.underdamped": "Underdamped",
  "regime.critical": "Critical",
  "regime.overdamped": "Overdamped",
  "explain.undamped": "No damping: the size of the oscillation does not change.",
  "explain.underdamped": "Underdamped: the mass oscillates and the oscillation shrinks.",
  "explain.critical": "Critically damped: the mass returns to equilibrium without oscillating.",
  "explain.overdamped":
    "Overdamped: the mass returns to equilibrium without oscillating, more slowly than at critical damping.",
  "results.energy":
    "Energy with {solver}: {end} at the end of the run, largest change {largest}, compared with the start.",
  "results.energyDamped": "Damping removes energy, so a fall is expected.",
  "results.tiny": "less than 0.0001%",
  "graph.x": "Displacement against time",
  "graph.v": "Velocity against time",
  "graph.energy": "Energy against time",
  "graph.axis.x": "x (m)",
  "graph.axis.v": "v (m/s)",
  "graph.axis.energy": "energy (J)",
  "series.total": "Total (solid)",
  "series.kinetic": "Kinetic (long dashes)",
  "series.potential": "Potential (short dashes)",
  "graph.column.kinetic": "kinetic (J)",
  "graph.column.potential": "potential (J)",
  "graph.column.total": "total (J)",
  "debug.timing":
    "Compute: {total} ms (simulation and series, not drawing). {steps} steps, step {dtMs} ms.",
} as const;

export const springMassT = createT("spring-mass", springMass);
