// The projectile lab's strings, with the shared ones.
import { common } from "./common";

export const en = {
  ...common,
  "projectile.title": "Projectile motion",
  "lab.fixedValues": "Gravity {gravityMps2} m/s², launch height {heightM} m.",
  "lab.compare": "Show the previous run as a dashed line",
  "mode.measure": "Measure",
  "param.speedMps": "Speed (m/s)",
  "param.angleDeg": "Angle (degrees)",
  "param.gravityMps2": "Gravity (m/s²)",
  "param.heightM": "Launch height (m)",
  "playback.state": "t = {timeS} s, x = {xM} m, y = {yM} m",
  "scene.label": "Projectile path. Range {rangeM} m, flight time {flightTimeS} s.",
  "scene.velocity": "v = {speedMps} m/s",
  "scene.aiming": "Not launched yet.",
  "lab.challenges": "Challenges",
  "lab.aiming": "Launch to see the results.",
  "results.summary":
    "Range: {rangeM} m, flight time {flightTimeS} s, maximum height {maxHeightM} m, impact speed {impactSpeedMps} m/s at {impactAngleDeg}° below the horizontal.",
  "graph.yx": "Path (y against x)",
  "graph.xt": "Distance against time",
  "graph.yt": "Height against time",
  "graph.vt": "Velocity against time",
  "graph.axis.x": "x (m)",
  "graph.axis.y": "y (m)",
  "graph.axis.velocity": "velocity (m/s)",
  "graph.series.x": "x (m)",
  "graph.series.y": "y (m)",
  "graph.series.speed": "speed (m/s)",
  "graph.series.vx": "vx (m/s)",
  "graph.series.vy": "vy (m/s)",
} as const;
