"use client";

// The question card: choose, commit, watch, then compare and explain.
import { useId, useState } from "react";
import { formatNumber } from "../../../lib/format";
import { predictionT } from "../../../lib/i18n/prediction";
import styles from "../../../lib/lab/lab.module.css";
import card from "../../../lib/lab/card.module.css";
import { isAnswer, isCorrect } from "./check";
import type { Prompt } from "./prompts";
import { promptAt, type Prediction } from "./state";

interface Props {
  prediction: Prediction;
  onCommit(answer: string): void;
  onNext(): void;
  onClose(): void;
}

function answerText(prompt: Prompt, answer: string): string {
  if (prompt.type === "number") return predictionT("prediction.metres", { value: answer });
  const option = prompt.options.find((o) => o.id === answer);
  return option ? predictionT(option.labelKey) : answer;
}

function actualText(prompt: Prompt): string {
  return prompt.type === "number"
    ? predictionT("prediction.metres", { value: formatNumber(prompt.correctValue(), 1) })
    : answerText(prompt, prompt.correctOption());
}

export function PredictionPanel({ prediction, onCommit, onNext, onClose }: Props) {
  const prompt = promptAt(prediction.index);
  const [draft, setDraft] = useState("");
  const id = useId();
  const { phase, answer } = prediction;

  return (
    <section className={card.prediction} aria-labelledby={`${id}-title`} data-testid="prediction">
      <h2 id={`${id}-title`}>{predictionT("prediction.title")}</h2>

      {phase === "predict" ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onCommit(draft);
          }}
        >
          {prompt.type === "choice" ? (
            <fieldset>
              <legend>{predictionT(prompt.questionKey)}</legend>
              {prompt.options.map((option) => (
                <label key={option.id}>
                  <input
                    type="radio"
                    name={`${id}-answer`}
                    value={option.id}
                    checked={draft === option.id}
                    onChange={() => setDraft(option.id)}
                  />
                  {predictionT(option.labelKey)}
                </label>
              ))}
            </fieldset>
          ) : (
            <>
              <p id={`${id}-question`}>{predictionT(prompt.questionKey)}</p>
              <label>
                {predictionT("prediction.number")}
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={draft}
                  aria-describedby={`${id}-question ${id}-tolerance`}
                  onChange={(event) => setDraft(event.target.value)}
                />
              </label>
              <p id={`${id}-tolerance`}>
                {predictionT("prediction.tolerance", { tolerance: prompt.toleranceM })}
              </p>
            </>
          )}
          <button type="submit" disabled={!isAnswer(prompt, draft)}>
            {predictionT("prediction.commit")}
          </button>
        </form>
      ) : (
        <>
          <p>{predictionT(prompt.questionKey)}</p>
          <p data-testid="your-prediction">
            {predictionT("prediction.yours", { answer: answerText(prompt, answer) })}
          </p>
        </>
      )}

      {/* Always present, so screen readers hear what appears inside it. */}
      <div aria-live="polite">
        {phase === "observe" && <p>{predictionT("prediction.watch")}</p>}
        {phase === "explain" && (
          <div data-testid="outcome">
            <p>{predictionT("prediction.actual", { answer: actualText(prompt) })}</p>
            <p className={card.verdict}>
              {predictionT(isCorrect(prompt, answer) ? "prediction.correct" : "prediction.wrong")}
            </p>
            {/* Open at first, so that the heading always has its text under it; a student may fold it away. */}
            <details open>
              <summary>{predictionT("prediction.why")}</summary>
              <ul>
                {prompt.evidence().map((item, i) => (
                  <li key={i}>{predictionT(item.key, item.values)}</li>
                ))}
              </ul>
              <p>{predictionT(prompt.explanationKey)}</p>
            </details>
          </div>
        )}
      </div>

      <div className={styles.row}>
        {phase === "explain" && (
          <button type="button" onClick={onNext}>
            {predictionT("prediction.next")}
          </button>
        )}
        <button type="button" onClick={onClose}>
          {predictionT("prediction.close")}
        </button>
      </div>
    </section>
  );
}
