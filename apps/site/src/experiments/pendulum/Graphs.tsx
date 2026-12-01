"use client";

// The angle graph, the energy graph (Advanced) and the tables behind them.
import { memo } from "react";
import { formatNumber } from "../../lib/format";
import { pendulumT as t } from "../../lib/i18n/pendulum";
import { DataTable } from "../../lib/lab/DataTable";
import { GraphPanel } from "../../lib/lab/GraphPanel";
import type { PendulumRun } from "./run";
import { SERIES, seriesLabels } from "./series";
import { angleRows, energyRows } from "./tables";

// Memoised: a table depends only on the run, so playback does not rebuild it.
export const AngleTable = memo(function AngleTable({ run }: { run: PendulumRun }) {
  return (
    <DataTable
      label={t("graph.theta")}
      headers={[t("graph.axis.time"), t("graph.column.full"), t("graph.column.small")]}
      rows={angleRows(run).map(([timeS = 0, full = 0, small = 0]) => [
        formatNumber(timeS, 3),
        formatNumber(full, 2),
        formatNumber(small, 2),
      ])}
    />
  );
});

export const EnergyTable = memo(function EnergyTable({ run }: { run: PendulumRun }) {
  return (
    <DataTable
      label={t("graph.energy")}
      headers={[t("graph.axis.time"), t("graph.axis.energy")]}
      rows={energyRows(run).map(([timeS = 0, energy = 0]) => [
        formatNumber(timeS, 3),
        energy.toPrecision(5),
      ])}
    />
  );
});

interface Props {
  run: PendulumRun;
  timeS: number;
  onSeek(timeS: number): void;
}

const cursor = ({ run, timeS, onSeek }: Props) => ({
  x: run.t,
  xMax: run.durationS,
  cursorX: timeS,
  onPickX: (x: number) => onSeek(Math.min(run.durationS, Math.max(0, x))),
});

export function AngleGraph(props: Props) {
  const { run } = props;
  const labels = seriesLabels(run.settings.solver);
  return (
    <GraphPanel
      id="theta"
      title={t("graph.theta")}
      xLabel={t("graph.axis.time")}
      yLabel={t("graph.axis.theta")}
      series={[
        { ...SERIES.full, label: labels.full, values: run.thetaDeg },
        { ...SERIES.small, label: labels.small, values: run.smallDeg },
      ]}
      table={<AngleTable run={run} />}
      {...cursor(props)}
    />
  );
}

/** Energy of the chosen solver. The note says why the small-angle pendulum has no curve. */
export function EnergyGraph(props: Props) {
  const { run } = props;
  if (!run.energyChange) return <p>{t("graph.energyNone")}</p>;
  return (
    <div>
      <GraphPanel
        id="energy"
        title={t("graph.energy")}
        xLabel={t("graph.axis.time")}
        yLabel={t("graph.axis.energy")}
        // Energies can be far below 1 J/kg, so the axis fits the data.
        minYTop={0}
        series={[
          { ...SERIES.full, label: seriesLabels(run.settings.solver).full, values: run.energyJPerKg },
        ]}
        table={<EnergyTable run={run} />}
        {...cursor(props)}
      />
      <p>{t("graph.energyNote")}</p>
    </div>
  );
}
