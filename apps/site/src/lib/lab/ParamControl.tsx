"use client";

// A slider paired with a numeric input, with one visible label that names the unit.
import { useId, useState, type CSSProperties } from "react";
import { commonT as t } from "../i18n/common";
import styles from "./lab.module.css";

interface Props<Name extends string> {
  name: Name;
  label: string;
  value: number;
  min: number;
  max: number;
  /** Step of the slider. Typed values and links are not limited to it. */
  step: number;
  /** Receives raw input; the caller clamps it. */
  onChange(name: Name, input: string): void;
  /** Read-only: an assignment link fixed this value. */
  locked?: boolean;
}

export function ParamControl<Name extends string>({
  name,
  label,
  value,
  min,
  max,
  step,
  onChange,
  locked = false,
}: Props<Name>) {
  const id = useId();
  const noteId = `${id}-locked`;
  // What is being typed. Committed on Enter or when leaving the field, so typing is not clamped.
  const [draft, setDraft] = useState<string | null>(null);

  const commit = () => {
    // An emptied or unreadable field keeps the current value.
    if (draft !== null && draft !== "") onChange(name, draft);
    setDraft(null);
  };

  return (
    <div className={styles.param}>
      <label htmlFor={id} id={`${id}-label`}>
        {label}
      </label>
      <input
        id={id}
        name={name}
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step="any"
        readOnly={locked}
        aria-describedby={locked ? noteId : undefined}
        value={draft ?? String(value)}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") commit();
        }}
      />
      <input
        type="range"
        aria-labelledby={`${id}-label`}
        data-param={name}
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ "--p": (value - min) / (max - min) } as CSSProperties}
        disabled={locked}
        onChange={(event) => {
          setDraft(null);
          onChange(name, event.target.value);
        }}
      />
      {locked && (
        <p id={noteId} className={styles.lockedNote}>
          {t("lab.lockedByTeacher")}
        </p>
      )}
    </div>
  );
}
