// What a question must give back if it is closed unanswered: the mode and values it replaced.
import type { Mode, Params } from "./definition";

export interface Snapshot {
  mode: Mode;
  params: Params;
}
