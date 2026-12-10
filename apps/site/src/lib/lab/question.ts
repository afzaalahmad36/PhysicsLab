// Predict → Observe → Explain as a small state machine kept in memory only. This decides what is
// locked; each lab's prompts and card are its own.

export type Phase =
  /** No answer yet: everything that would reveal it is locked. */
  | "predict"
  /** Committed, watching the run. */
  | "observe"
  /** The run has been seen: show the comparison and explanation. */
  | "explain";

export interface Question<Params> {
  index: number;
  phase: Phase;
  answer: string;
  /** The lab's setup before the first question, restored if an unanswered one is closed. */
  returnTo: Params;
}

export const newQuestion = <Params>(index: number, returnTo: Params): Question<Params> => ({
  index,
  phase: "predict",
  answer: "",
  returnTo,
});

/** Commits an answer. It cannot be changed afterwards. */
export const commitAnswer = <Params>(question: Question<Params>, answer: string): Question<Params> =>
  question.phase === "predict" && answer !== ""
    ? { ...question, phase: "observe", answer }
    : question;

/** Called when the committed run has been watched to the end. */
export const observed = <Params>(question: Question<Params>): Question<Params> =>
  question.phase === "observe" ? { ...question, phase: "explain" } : question;
