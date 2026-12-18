"use client";

// The question card: choose, commit, then compare and explain. The lab is static, so there is nothing to watch.
import { useId, useState } from "react";
import { predictionT as t } from "../../../lib/i18n/circuit-prediction";
import card from "../../../lib/lab/card.module.css";
import styles from "../../../lib/lab/lab.module.css";
import type { Question } from "../../../lib/lab/question";
import type { Snapshot } from "../snapshot";
import { isAnswer, promptAt, type Prompt } from "./prompts";

interface Props {
  question: Question<Snapshot>;
  onCommit(answer: string): void;
  onNext(): void;
  onClose(): void;
}

function answerText(prompt: Prompt, answer: string): string {
  const option = prompt.options.find((o) => o.id === answer);
  return option ? t(option.labelKey, prompt.questionValues) : answer;
}

export function PredictionPanel({ question, onCommit, onNext, onClose }: Props) {
  const prompt = promptAt(question.index);
  const [draft, setDraft] = useState("");
  const id = useId();
  const { phase, answer } = question;
  const asked = t(prompt.questionKey, prompt.questionValues);
  const evidence = phase === "explain" ? prompt.evidence() : null;

  return (
    <section className={card.prediction} aria-labelledby={`${id}-title`} data-testid="prediction">
      <h2 id={`${id}-title`}>{t("prediction.title")}</h2>

      {phase === "predict" ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (isAnswer(prompt, draft)) onCommit(draft);
          }}
        >
          <fieldset>
            <legend>{asked}</legend>
            {prompt.options.map((option) => (
              <label key={option.id}>
                <input
                  type="radio"
                  name={`${id}-answer`}
                  value={option.id}
                  checked={draft === option.id}
                  onChange={() => setDraft(option.id)}
                />
                {t(option.labelKey, prompt.questionValues)}
              </label>
            ))}
          </fieldset>
          <button type="submit" disabled={!isAnswer(prompt, draft)}>
            {t("prediction.commit")}
          </button>
        </form>
      ) : (
        <>
          <p>{asked}</p>
          <p data-testid="your-prediction">
            {t("prediction.yours", { answer: answerText(prompt, answer) })}
          </p>
        </>
      )}

      {/* Always present, so screen readers hear what appears inside it. */}
      <div aria-live="polite">
        {evidence && (
          <div data-testid="outcome">
            <p>
              {t("prediction.actual", { answer: answerText(prompt, prompt.correctOption()) })}
            </p>
            <p className={card.verdict}>
              {t(answer === prompt.correctOption() ? "prediction.correct" : "prediction.wrong")}
            </p>
            {/* Open at first, so that the heading always has its text under it. */}
            <details open>
              <summary>{t("prediction.why")}</summary>
              <ul>
                <li>{t(evidence.key, evidence.values)}</li>
              </ul>
              <p>{t(prompt.explanationKey)}</p>
            </details>
          </div>
        )}
      </div>

      <div className={styles.row}>
        {phase === "explain" && (
          <button type="button" onClick={onNext}>
            {t("prediction.next")}
          </button>
        )}
        <button type="button" onClick={onClose}>
          {t("prediction.close")}
        </button>
      </div>
    </section>
  );
}
