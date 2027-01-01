// Strings that every lab shows.
import { createT } from "./create";

export const common = {
  "app.title": "PhysicsLab",
  "nav.theory": "Read the theory",
  "lab.loading": "Loading the lab…",
  "lab.versionWarning":
    "This link was made for a different version of the experiment. Check the values.",
  "lab.lockedByTeacher": "Set by your teacher",
  "projector.enter": "Projector view",
  "projector.exit": "Exit projector view",
  "mode.legend": "Mode",
  "mode.guided": "Guided",
  "mode.free": "Free",
  "section.scene": "Scene",
  "section.controls": "Controls",
  "section.graphs": "Graphs",
  "tabs.label": "Lab panels",
  "tabs.controls": "Controls",
  "tabs.graph": "Graph",
  "tabs.data": "Data",
  "playback.play": "Play",
  "playback.pause": "Pause",
  "playback.reset": "Reset",
  "playback.launch": "Launch",
  "playback.speed": "Playback",
  "playback.rate": "{rate}×",
  "playback.timeline": "Time",
  "graph.axis.time": "t (s)",
  "graph.tableToggle": "View as table",
  "graph.tableToggleFor": "View as table: {graph}",
  "graph.graphToggle": "View as graph",
  "graph.graphToggleFor": "View as graph: {graph}",
  "unit.metres": "{value} m",
  "unit.seconds": "{value} s",
} as const;

export const commonT = createT("common", common);
