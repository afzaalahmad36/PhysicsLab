"use client";

// A number input with its slider, for the Measure views.
import { useId } from "react";
import { roundTo } from "../measurement/instruments";
import { parseOnScale, type Scale } from "../measurement/session";

interface Props {
  label: string;
  sliderLabel: string;
  scale: Scale;
  sliderStep: number;
  value: string;
  disabled?: boolean;
  onChange(value: string): void;
}

export function MeasureField({
  label,
  sliderLabel,
  scale,
  sliderStep,
  value,
  disabled,
  onChange,
}: Props) {
  const id = useId();
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min={scale.min}
        max={scale.max}
        step="any"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      />
      <input
        type="range"
        aria-label={sliderLabel}
        min={scale.min}
        max={scale.max}
        step={sliderStep}
        value={parseOnScale(value, scale) ?? scale.min}
        disabled={disabled}
        onChange={(event) => onChange(String(roundTo(Number(event.target.value), scale.resolution)))}
      />
    </>
  );
}
