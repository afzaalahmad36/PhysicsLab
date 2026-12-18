"use client";

// The source voltage against the total current, and the table behind it and each resistor's numbers.
import { memo } from "react";
import { circuitT as t } from "../../lib/i18n/circuit";
import { DataTable } from "../../lib/lab/DataTable";
import { GraphPanel } from "../../lib/lab/GraphPanel";
import { formatNumber } from "../../lib/format";
import { sig } from "./results";
import type { CircuitRun } from "./run";

const SOLID: number[] = [];

export const SweepTable = memo(function SweepTable({ run }: { run: CircuitRun }) {
  return (
    <DataTable
      label={t("graph.vi")}
      headers={[t("table.v"), t("table.i")]}
      rows={Array.from(run.sweepVoltageV, (v, i) => [formatNumber(v, 0), sig(run.sweepCurrentA[i] ?? 0)])}
    />
  );
});

export const ResistorTable = memo(function ResistorTable({ run }: { run: CircuitRun }) {
  return (
    <DataTable
      label={t("table.perResistor")}
      headers={[t("table.resistor"), t("table.r"), t("table.v"), t("table.i"), t("table.p")]}
      rows={run.solution.resistors.map((r, i) => [
        `R${i + 1}`,
        formatNumber(r.resistanceOhm, 0),
        formatNumber(r.voltageV, 2),
        sig(r.currentA),
        sig(r.powerW),
      ])}
    />
  );
});

interface Props {
  run: CircuitRun;
  /** The source voltage, volts. */
  onPickVoltageV(voltageV: number): void;
}

export function VoltageGraph({ run, onPickVoltageV }: Props) {
  const { totalResistanceOhm, totalCurrentA } = run.solution;
  return (
    <GraphPanel
      id="vi"
      title={t("graph.vi")}
      xLabel={t("graph.axis.current")}
      yLabel={t("graph.axis.voltage")}
      x={run.sweepCurrentA}
      xMax={run.sweepCurrentA[run.sweepCurrentA.length - 1] ?? 0}
      minYTop={run.sweepVoltageV[run.sweepVoltageV.length - 1] ?? 0}
      series={[{ color: "var(--series-1)", dash: SOLID, label: t("graph.vi"), values: run.sweepVoltageV }]}
      table={<SweepTable run={run} />}
      cursorX={totalCurrentA}
      onPickX={(currentA) => onPickVoltageV(currentA * totalResistanceOhm)}
    />
  );
}
