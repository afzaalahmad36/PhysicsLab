"use client";

import { t } from "../../lib/i18n";
import { ParamControl as SharedParamControl } from "../../lib/lab/ParamControl";
import { PARAM_SPECS, SLIDER_STEPS, type ParamName } from "./definition";

interface Props {
  name: ParamName;
  value: number;
  /** Narrower limits than the lab's, e.g. for a challenge. */
  range?: { min: number; max: number } | undefined;
  /** Receives raw input; the caller clamps it. */
  onChange(name: ParamName, input: string): void;
  locked?: boolean;
}

/** One projectile parameter, with its label, limits and slider step. */
export function ParamControl({ name, value, range, onChange, locked }: Props) {
  const { min, max } = range ?? PARAM_SPECS[name];
  return (
    <SharedParamControl
      name={name}
      label={t(`param.${name}`)}
      value={value}
      min={min}
      max={max}
      step={SLIDER_STEPS[name]}
      onChange={onChange}
      locked={locked ?? false}
    />
  );
}
