"use client";

// A slider paired with a numeric input, with one visible label that names the unit.
import { useId, useState } from "react";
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
}

export function ParamControl<Name extends string>({
  name,
  label,
  value,
  min,
  max,
  step,
  onChange,
}: Props<Name>) {
  const id = useId();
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
        onChange={(event) => {
          setDraft(null);
          onChange(name, event.target.value);
        }}
      />
    </div>
  );
}
