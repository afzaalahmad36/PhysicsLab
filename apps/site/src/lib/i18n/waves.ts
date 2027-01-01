// The waves lab's strings, with the shared ones.
import { common } from "./common";
import { createT } from "./create";

export const waves = {
  ...common,
  "waves.title": "Waves on a string",
  "mode.travelling": "Travelling wave",
  "mode.standing": "Standing wave",
  "mode.measure": "Measure",
  "prediction.start": "Start a prediction",
  "prediction.locked": "Make your prediction first. The results are hidden until then.",
  "graph.press": "Press Play to see the graph.",
  "param.tensionN": "Tension (N)",
  "param.linearDensityKgPerM": "Mass per metre (kg/m)",
  "param.amplitudeM": "Amplitude (m)",
  "param.frequencyHz": "Frequency (Hz)",
  "param.lengthM": "String length (m)",
  "param.harmonic": "Harmonic number n",
  "param.probeM": "Graph position (m)",
  "controls.components": "Show the two travelling waves",
  "controls.fixedTravelling": "The wave moves to the right along a string {spanM} m long.",
  "controls.fixedStanding": "Both ends of the string are fixed.",
  "scene.labelTravelling":
    "A wave of amplitude {amplitudeM} m and wavelength {wavelengthM} m travelling to the right along a string.",
  "scene.labelStanding":
    "Harmonic {n} of a string {lengthM} m long, fixed at both ends, with amplitude {amplitudeM} m.",
  "scene.labelLocked": "A string at rest. Make your prediction to see the wave.",
  "scene.amplitude": "± {amplitudeM} m",
  "scene.span": "{spanM} m of string",
  "playback.state": "t = {timeS} s. y = {yM} m at x = {probeM} m.",
  "unit.hertz": "{value} Hz",
  "unit.metresPerSecond": "{value} m/s",
  "results.speed": "Wave speed",
  "results.wavelength": "Wavelength",
  "results.frequency": "Frequency",
  "results.travelling":
    "Wave speed {speed}, wavelength {wavelength}, frequency {frequency}. The speed is the frequency times the wavelength.",
  "results.standing":
    "Harmonic {n}: frequency {frequency}, which is {n} times the fundamental {fundamental}. Wavelength {wavelength}, wave speed {speed}. {antinodes} antinodes and {nodes} nodes, the two ends included.",
  "results.steep":
    "The steepest slope of the string is {slope}. The formulas assume a string that is nearly flat (slope under 0.3), so treat these values with care.",
  "graph.y": "Displacement at x = {probe} m against time",
  "graph.axis.y": "y (m)",
} as const;

export const wavesT = createT("waves", waves);
