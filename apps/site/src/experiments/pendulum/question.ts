// The pendulum's questions: the shared state machine (lib/lab/question.ts) over its setup.
import type { Question as Shared } from "../../lib/lab/question";
import type { Params } from "./definition";

export { commitAnswer, newQuestion, observed, type Phase } from "../../lib/lab/question";
export type Question = Shared<Params>;
