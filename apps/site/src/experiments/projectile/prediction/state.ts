// Predict → Observe → Explain, as a small state machine. Kept in memory only: no storage.
import type { Params } from "../definition";
import { isAnswer } from "./check";
import { PROMPTS, type Prompt } from "./prompts";

export type Phase =
  /** No answer yet: everything that would reveal it is locked. */
  | "predict"
  /** Committed, watching the flight. */
  | "observe"
  /** The flight has been seen: show the comparison and explanation. */
  | "explain";

export interface Prediction {
  index: number;
  phase: Phase;
  answer: string;
  /** The lab's setup before the first question, restored if the question is closed. */
  returnTo: Params;
}

export function promptAt(index: number): Prompt {
  return PROMPTS[index % PROMPTS.length] ?? PROMPTS[0];
}

export function startPrediction(index: number, returnTo: Params): Prediction {
  return { index: index % PROMPTS.length, phase: "predict", answer: "", returnTo };
}

/** Commits an answer. It cannot be changed afterwards. */
export function commit(prediction: Prediction, answer: string): Prediction {
  if (prediction.phase !== "predict" || !isAnswer(promptAt(prediction.index), answer)) {
    return prediction;
  }
  return { ...prediction, phase: "observe", answer };
}

/** Called when the committed run has been watched to the end. */
export function observed(prediction: Prediction): Prediction {
  return prediction.phase === "observe" ? { ...prediction, phase: "explain" } : prediction;
}
