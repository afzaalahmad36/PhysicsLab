// The ripple tank's strings, with the shared ones.
import { common } from "./common";
import { createT } from "./create";

export const ripple = {
  ...common,
  "ripple.title": "Ripple tank",
  "mode.ripples": "Moving water",
  "mode.pattern": "Still pattern",
  "mode.measure": "Measure",
  "param.separationCm": "Distance between sources (cm)",
  "param.wavelengthCm": "Wavelength (cm)",
  "param.frequencyHz": "Frequency (Hz)",
  "param.phaseDeg": "Source 2 ahead by (degrees)",
  "param.probeXCm": "Probe, sideways x (cm)",
  "param.probeYCm": "Probe, forward y (cm)",
  "controls.probeHelp": "Tap the water, or drag the ring, to move the probe.",
  "prediction.start": "Start a prediction",
  "prediction.locked": "Make your prediction first. The results are hidden until then.",
  "graph.press": "Press Play to see the graph.",
  "scene.labelLocked": "Two sources in still water. The waves are shown after you answer.",
  "scene.labelRipples":
    "Water seen from above: circular waves from two sources {separationCm} cm apart, wavelength {wavelengthCm} cm.",
  "scene.labelPattern":
    "Time-averaged pattern of two sources {separationCm} cm apart, wavelength {wavelengthCm} cm, with {lines} nodal lines dashed.",
  "playback.state": "t = {timeS} s. Height {yMm} mm at x = {xCm} cm, y = {yCm} cm.",
  "unit.centimetres": "{value} cm",
  "unit.centimetresPerSecond": "{value} cm/s",
  "results.pathDifference": "Path difference",
  "results.inWavelengths": "In wavelengths",
  "results.nodalLines": "Nodal lines",
  "results.maximum":
    "At the probe the path difference is {difference}, which is {wavelengths} wavelengths. The two waves arrive in step, so the water moves most here (antinodal). Nodal lines in the tank: {lines}. Wave speed {speed}.",
  "results.minimum":
    "At the probe the path difference is {difference}, which is {wavelengths} wavelengths. The two waves arrive opposite, so the water moves least here (nodal). Nodal lines in the tank: {lines}. Wave speed {speed}.",
  "results.between":
    "At the probe the path difference is {difference}, which is {wavelengths} wavelengths. The two waves are partly in step, between a nodal and an antinodal line. Nodal lines in the tank: {lines}. Wave speed {speed}.",
  "results.patternNote":
    "Bright water moves a lot, dark water little. A nodal line is not perfectly still: the nearer source's wave is a little higher than the other.",
  "graph.y": "Water height at the probe against time",
  "graph.axis.y": "y (mm)",
  "debug.times": "Field {fieldMs} ms, frame {frameMs} ms.",
} as const;

export const rippleT = createT("ripple", ripple);
