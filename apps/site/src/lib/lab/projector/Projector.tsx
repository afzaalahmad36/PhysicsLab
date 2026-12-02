"use client";
// The projector view (Phase 4B, Stage B): the scene and the readouts large, the rest hidden, and
// keyboard shortcuts for a teacher at the front of a room. A lazy chunk: it is downloaded only when
// the view is opened. The lab decides what each shortcut may do, so a locked question or a hidden
// measurement can never be bypassed from here: an action the lab leaves out does nothing, and is
// not listed.
import { useLayoutEffect, useState, type ReactNode } from "react";
import { projectorT as t } from "../../i18n/projector";
import styles from "./projector.module.css";

export interface ProjectorParam {
  name: string;
  label: string;
  value: string;
  /** Fixed by an assignment link: shown, but the arrows skip it. */
  locked?: boolean;
}

interface Props {
  /** The scene with its playback bar. */
  scene: ReactNode;
  /** The large readouts: state now and results. Null while a question is unanswered. */
  readout: ReactNode;
  /** An open question or challenge; null when there is none. */
  question: ReactNode;
  /** The parameters the arrows can change; empty when none may be. */
  params: readonly ProjectorParam[];
  onPlayPause?: (() => void) | undefined;
  onReset?: (() => void) | undefined;
  onStep?: ((name: string, steps: number) => void) | undefined;
  onExit: () => void;
  exitLabel: string;
  /** "Set by your teacher", shown beside a locked parameter. */
  lockedLabel: string;
}

/** Keys typed into a field belong to the field. */
const isTextEntry = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

export default function Projector({
  scene,
  readout,
  question,
  params,
  onPlayPause,
  onReset,
  onStep,
  onExit,
  exitLabel,
  lockedLabel,
}: Props) {
  const [selected, setSelected] = useState(0);
  // The arrows choose among the parameters that can change.
  const choices = params.filter((param) => !param.locked);
  const current = choices[Math.min(selected, choices.length - 1)];
  const canStep = !!onStep && choices.length > 0;

  // Before the first paint, so the shortcuts work from the moment the view can be seen.
  useLayoutEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey) return;
      if (isTextEntry(event.target)) return;
      const key = event.key;
      const act = (action: (() => void) | undefined) => {
        if (!action) return;
        event.preventDefault();
        action();
      };
      if (key === "Escape") act(onExit);
      // Space on a focused button presses it; anywhere else it plays or pauses.
      else if (key === " " && !(event.target instanceof HTMLButtonElement)) act(onPlayPause);
      else if (key === "r" || key === "R") act(onReset);
      else if (canStep && current && (key === "ArrowLeft" || key === "ArrowRight")) {
        const steps = (key === "ArrowRight" ? 1 : -1) * (event.shiftKey ? 10 : 1);
        act(() => onStep?.(current.name, steps));
      } else if (canStep && (key === "ArrowUp" || key === "ArrowDown")) {
        act(() => setSelected((i) => (i + (key === "ArrowDown" ? 1 : -1) + choices.length) % choices.length));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onPlayPause, onReset, onStep, onExit, canStep, current, choices.length]);

  return (
    <section className={styles.projector} aria-label={t("projector.label")} data-testid="projector">
      <div className={styles.bar}>
        <button type="button" onClick={onExit}>
          {exitLabel}
        </button>
      </div>
      {question}
      <div className={styles.scene}>{scene}</div>
      {readout && <div className={styles.readout}>{readout}</div>}
      {params.length > 0 && (
        <ul className={styles.params} aria-label={t("projector.params")} data-testid="projector-params">
          {params.map((param) => (
            <li
              key={param.name}
              aria-current={param === current ? "true" : undefined}
              data-selected={param === current ? "true" : undefined}
            >
              <span aria-hidden="true">{param === current ? "▶" : ""}</span>
              {param.label}: <strong>{param.value}</strong>
              {param.locked && <small> ({lockedLabel})</small>}
            </li>
          ))}
        </ul>
      )}
      <ul className={styles.legend} aria-label={t("projector.shortcuts")} data-testid="projector-keys">
        {onPlayPause && (
          <li>
            <kbd>{t("projector.space")}</kbd> {t("projector.key.play")}
          </li>
        )}
        {onReset && (
          <li>
            <kbd>R</kbd> {t("projector.key.reset")}
          </li>
        )}
        {canStep && current && (
          <>
            <li>
              <kbd>←</kbd> <kbd>→</kbd> {t("projector.key.step", { name: current.label })}
            </li>
            <li>
              <kbd>↑</kbd> <kbd>↓</kbd> {t("projector.key.choose")}
            </li>
          </>
        )}
        <li>
          <kbd>Esc</kbd> {t("projector.key.exit")}
        </li>
      </ul>
    </section>
  );
}
