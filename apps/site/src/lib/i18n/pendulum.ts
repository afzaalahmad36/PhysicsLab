// The pendulum lab's strings, with the shared ones.
import { common } from "./common";
import { createT } from "./create";

export const pendulum = {
  ...common,
  "pendulum.title": "Simple pendulum",
  "mode.advanced": "Advanced",
  "mode.measure": "Measure",
  "param.lengthM": "Length (m)",
  "param.amplitudeDeg": "Amplitude (degrees)",
  "param.gravityMps2": "Gravity (m/s²)",
  "param.dampingPerS": "Damping (per second)",
  "param.periods": "Run length (periods)",
  "param.dtMs": "Time step (ms)",
  "controls.fixed": "Gravity {gravityMps2} m/s², no damping, {periods} periods.",
  "controls.solver": "Solver",
  "controls.stepRaised":
    "Step used: {used} ms, raised from {chosen} ms to keep long runs fast.",
  "solver.rk4": "RK4",
  "solver.semiImplicitEuler": "Semi-implicit Euler",
  "solver.euler": "Explicit Euler",
  "solver.analytical": "Small-angle formula",
  "series.full": "{solver} (solid)",
  "series.formulaChosen": "Chosen formula (solid)",
  "series.small": "Small angle (dashed)",
  "prediction.start": "Start a prediction",
  "graph.press": "Press Play to see the graph.",
  "prediction.locked": "Make your prediction first. The results are hidden until then.",
  "scene.label": "Pendulum of length {lengthM} m, released at {amplitudeDeg} degrees.",
  "scene.length": "L = {lengthM} m",
  "playback.state": "t = {timeS} s. Solid: θ = {thetaDeg}°. Dashed: θ = {smallDeg}°.",
  "results.exact": "Exact period",
  "results.small": "Small-angle period",
  "results.difference": "Difference",
  "unit.percent": "{value}%",
  "results.periods":
    "Exact period {exact} s, small-angle period {small} s: the exact period is {percent}% longer (ratio {ratio}).",
  "results.periodsUndamped":
    "Without damping: Exact period {exact} s, small-angle period {small} s: the exact period is {percent}% longer (ratio {ratio}).",
  "results.energy":
    "Energy with {solver}: {end} at the end of the run, largest change {largest}, compared with the start.",
  "results.energyDamped": "Damping removes energy, so a fall is expected.",
  "results.tiny": "less than 0.0001%",
  "results.spun":
    "The bob went over the top: the numerical error added enough energy to make it spin.",
  "graph.theta": "Angle against time",
  "graph.energy": "Energy against time",
  "graph.axis.theta": "θ (degrees)",
  "graph.axis.energy": "energy per unit mass (J/kg)",
  "graph.column.full": "θ, solid (degrees)",
  "graph.column.small": "θ, small angle (degrees)",
  "graph.energyNote": "The small-angle formula does not conserve this energy, so it is not drawn.",
  "graph.energyNone":
    "The small-angle formula does not conserve this energy, so there is no energy graph. Choose a numerical solver.",
  "debug.timing":
    "Compute: {total} ms (simulation and series, not drawing). {steps} steps for each pendulum, step {dtMs} ms.",
} as const;

export const pendulumT = createT("pendulum", pendulum);
