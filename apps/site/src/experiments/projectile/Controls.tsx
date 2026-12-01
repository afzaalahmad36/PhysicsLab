"use client";

// Each parameter is a slider paired with a numeric input and one visible label with its unit.
import { useId, useState } from "react";
import { t } from "../../lib/i18n";
import { PARAM_SPECS, type ParamName } from "./definition";
import styles from "./lab.module.css";

const STEPS: Record<ParamName, number> = {
  speedMps: 0.5,
  angleDeg: 1,
  gravityMps2: 0.01,
  heightM: 0.5,
};

interface Props {
  name: ParamName;
  value: number;
  /** Receives raw input; the caller clamps it. */
  onChange(name: ParamName, input: string): void;
}

export function ParamControl({ name, value, onChange }: Props) {
  const id = useId();
  // What is being typed. Committed on Enter or when leaving the field, so typing is not clamped.
  const [draft, setDraft] = useState<string | null>(null);
  const { min, max } = PARAM_SPECS[name];

  const commit = () => {
    // An emptied or unreadable field keeps the current value.
    if (draft !== null && draft !== "") onChange(name, draft);
    setDraft(null);
  };

  return (
    <div className={styles.param}>
      <label htmlFor={id} id={`${id}-label`}>
        {t(`param.${name}`)}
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
        step={STEPS[name]}
        value={value}
        onChange={(event) => {
          setDraft(null);
          onChange(name, event.target.value);
        }}
      />
    </div>
  );
}
