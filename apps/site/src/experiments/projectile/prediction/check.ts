// Judges a committed answer.
import type { Prompt } from "./prompts";

const MAX_ANSWER_M = 1_000_000;

/** Whether `answer` can be committed: a listed option, or a sensible number. */
export function isAnswer(prompt: Prompt, answer: string): boolean {
  if (prompt.type === "choice") return prompt.options.some((option) => option.id === answer);
  const value = Number(answer);
  return answer.trim() !== "" && Number.isFinite(value) && value >= 0 && value <= MAX_ANSWER_M;
}

export function isCorrect(prompt: Prompt, answer: string): boolean {
  if (!isAnswer(prompt, answer)) return false;
  if (prompt.type === "choice") return answer === prompt.correctOption();
  return Math.abs(Number(answer) - prompt.correctValue()) <= prompt.toleranceM;
}
