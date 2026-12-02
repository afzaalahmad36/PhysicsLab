// Which parameters each mode lets the student change. Shared by the lab and the assignment builder.
import type { Mode, ParamName } from "./definition";

export const CONTROLS: Record<Mode, readonly ParamName[]> = {
  guided: ["lengthM", "amplitudeDeg"],
  free: ["lengthM", "amplitudeDeg", "gravityMps2", "periods"],
  advanced: ["lengthM", "amplitudeDeg", "gravityMps2", "dampingPerS", "periods", "dtMs"],
  measure: [],
};
