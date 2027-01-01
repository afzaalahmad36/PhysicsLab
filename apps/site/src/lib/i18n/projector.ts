// Strings of the projector view. Imported only by the projector chunk, loaded when that view opens.
import { createT } from "./create";

export const projectorT = createT("projector", {
  "projector.label": "Projector view",
  "projector.params": "Parameters",
  "projector.shortcuts": "Keyboard shortcuts",
  "projector.space": "Space",
  "projector.key.play": "Play or pause",
  "projector.key.reset": "Reset",
  "projector.key.step": "Change {name} (Shift: ten steps)",
  "projector.key.choose": "Choose the parameter",
  "projector.key.exit": "Exit projector view",
});
