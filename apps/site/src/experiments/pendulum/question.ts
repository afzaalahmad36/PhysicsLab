// Predict → Observe → Explain for the pendulum, as a small state machine kept in memory only. The
// prompts and the card are in a lazy chunk (prediction/); this part decides what is locked.
import type { Params } from "./definition";

export type Phase =
  /** No answer yet: everything that would reveal it is locked. */
  | "predict"
  /** Committed, watching the swing. */
  | "observe"
  /** The run has been seen: show the comparison and explanation. */
  | "explain";

export interface Question {
  index: number;
  phase: Phase;
  answer: string;
  /** The lab's setup before the first question, restored if an unanswered one is closed. */
  returnTo: Params;
}

export const newQuestion = (index: number, returnTo: Params): Question => ({
  index,
  phase: "predict",
  answer: "",
  returnTo,
});

/** Commits an answer. It cannot be changed afterwards. */
export const commitAnswer = (question: Question, answer: string): Question =>
  question.phase === "predict" && answer !== ""
    ? { ...question, phase: "observe", answer }
    : question;

/** Called when the committed run has been watched to the end. */
export const observed = (question: Question): Question =>
  question.phase === "observe" ? { ...question, phase: "explain" } : question;
