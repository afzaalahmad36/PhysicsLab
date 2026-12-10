"use client";

// The position graph, the velocity and energy graphs (Advanced) and the tables behind them.
import { memo } from "react";
import { formatNumber } from "../../lib/format";
import { springMassT as t } from "../../lib/i18n/spring-mass";
import { graphCursor } from "../../lib/lab/cursor";
import { DataTable } from "../../lib/lab/DataTable";
import { GraphPanel } from "../../lib/lab/GraphPanel";
import type { SpringMassRun } from "./run";
import { energyRows, positionRows, velocityRows } from "./tables";

const SOLID: number[] = [];

// Memoised: a table depends only on the run, so playback does not rebuild it.
export const PositionTable = memo(function PositionTable({ run }: { run: SpringMassRun }) {
  return (
    <DataTable
      label={t("graph.x")}
      headers={[t("graph.axis.time"), t("graph.axis.x")]}
      rows={positionRows(run).map(([timeS = 0, x = 0]) => [
        formatNumber(timeS, 3),
        formatNumber(x, 3),
      ])}
    />
  );
});

export const VelocityTable = memo(function VelocityTable({ run }: { run: SpringMassRun }) {
  return (
    <DataTable
      label={t("graph.v")}
      headers={[t("graph.axis.time"), t("graph.axis.v")]}
      rows={velocityRows(run).map(([timeS = 0, v = 0]) => [
        formatNumber(timeS, 3),
        formatNumber(v, 3),
      ])}
    />
  );
});

export const EnergyTable = memo(function EnergyTable({ run }: { run: SpringMassRun }) {
  return (
    <DataTable
      label={t("graph.energy")}
      headers={[
        t("graph.axis.time"),
        t("graph.column.kinetic"),
        t("graph.column.potential"),
        t("graph.column.total"),
      ]}
      rows={energyRows(run).map(([timeS = 0, ...energies]) => [
        formatNumber(timeS, 3),
        ...energies.map((e) => e.toPrecision(4)),
      ])}
    />
  );
});

interface Props {
  run: SpringMassRun;
  timeS: number;
  onSeek(timeS: number): void;
}

export function PositionGraph({ run, timeS, onSeek }: Props) {
  return (
    <GraphPanel
      id="x"
      title={t("graph.x")}
      xLabel={t("graph.axis.time")}
      yLabel={t("graph.axis.x")}
      // Displacements are well under 1 m, so the axis fits the data.
      minYTop={0}
      series={[{ color: "var(--series-1)", dash: SOLID, label: t("graph.x"), values: run.xM }]}
      table={<PositionTable run={run} />}
      {...graphCursor(run, timeS, onSeek)}
    />
  );
}

export function VelocityGraph({ run, timeS, onSeek }: Props) {
  return (
    <GraphPanel
      id="v"
      title={t("graph.v")}
      xLabel={t("graph.axis.time")}
      yLabel={t("graph.axis.v")}
      minYTop={0}
      series={[{ color: "var(--series-1)", dash: SOLID, label: t("graph.v"), values: run.vMps }]}
      table={<VelocityTable run={run} />}
      {...graphCursor(run, timeS, onSeek)}
    />
  );
}

export function EnergyGraph({ run, timeS, onSeek }: Props) {
  return (
    <GraphPanel
      id="energy"
      title={t("graph.energy")}
      xLabel={t("graph.axis.time")}
      yLabel={t("graph.axis.energy")}
      minYTop={0}
      series={[
        { color: "var(--series-1)", dash: SOLID, label: t("series.total"), values: run.energyJ },
        { color: "var(--series-2)", dash: [8, 5], label: t("series.kinetic"), values: run.kineticJ },
        {
          color: "var(--series-3)",
          dash: [2, 4],
          label: t("series.potential"),
          values: run.potentialJ,
        },
      ]}
      table={<EnergyTable run={run} />}
      {...graphCursor(run, timeS, onSeek)}
    />
  );
}
