// Which parameters each mode lets the student change. Shared by the lab and the assignment builder.
import { PARAM_NAMES, type Mode, type ParamName } from "./definition";

export const CONTROLS: Record<Mode, readonly ParamName[]> = {
  guided: ["speedMps", "angleDeg"],
  free: PARAM_NAMES,
  measure: [],
};
