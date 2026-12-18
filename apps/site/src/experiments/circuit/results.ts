// Results as text, with units.
import { formatNumber } from "../../lib/format";
import { circuitT as t } from "../../lib/i18n/circuit";
import type { CircuitRun } from "./run";

/** value with three significant figures, never in exponent form (values here are 1e-4 to 1e3). */
export function sig(value: number): string {
  if (value === 0) return "0";
  return formatNumber(value, Math.max(0, 2 - Math.floor(Math.log10(Math.abs(value)))));
}

export const volts = (value: number) => t("unit.volts", { value: formatNumber(value, 2) });
export const ohms = (value: number) => t("unit.ohms", { value: formatNumber(value, value >= 100 ? 0 : 1) });
/** Amperes, or milliamperes below 0.1 A. */
export const amperes = (value: number) =>
  value !== 0 && value < 0.1
    ? t("unit.milliamperes", { value: sig(value * 1000) })
    : t("unit.amperes", { value: sig(value) });
export const watts = (value: number) =>
  value !== 0 && value < 0.1
    ? t("unit.milliwatts", { value: sig(value * 1000) })
    : t("unit.watts", { value: sig(value) });

/** The numbers of the sentence below, for the large tiles. */
export function resultTiles(run: CircuitRun): [string, string][] {
  const { totalResistanceOhm, totalCurrentA, powerW } = run.solution;
  return [
    [t("results.resistance"), ohms(totalResistanceOhm)],
    [t("results.current"), amperes(totalCurrentA)],
    [t("results.power"), watts(powerW)],
  ];
}

export function resultText(run: CircuitRun): string {
  const { solution, circuit } = run;
  const [a, b] = solution.resistors;
  if (circuit.sourceVoltageV === 0) return t("results.off");
  return t(`results.${circuit.layout}`, {
    voltage: volts(circuit.sourceVoltageV),
    current: amperes(solution.totalCurrentA),
    total: ohms(solution.totalResistanceOhm),
    power: watts(solution.powerW),
    r1: ohms(circuit.resistor1Ohm),
    r2: ohms(circuit.resistor2Ohm ?? 0),
    v1: volts(a?.voltageV ?? 0),
    v2: volts(b?.voltageV ?? 0),
    i1: amperes(a?.currentA ?? 0),
    i2: amperes(b?.currentA ?? 0),
  });
}

export const slopeText = (run: CircuitRun) =>
  t("results.slope", { total: ohms(run.solution.totalResistanceOhm) });
