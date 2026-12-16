"use client";

// The water's height at the probe against time, and the table behind it.
import { memo } from "react";
import { formatNumber } from "../../lib/format";
import { rippleT as t } from "../../lib/i18n/ripple";
import { graphCursor } from "../../lib/lab/cursor";
import { DataTable } from "../../lib/lab/DataTable";
import { GraphPanel } from "../../lib/lab/GraphPanel";
import { periodRows } from "../../lib/lab/rows";
import { PERIODS } from "./definition";
import type { RippleRun } from "./run";

const SOLID: number[] = [];

export const HeightTable = memo(function HeightTable({ run }: { run: RippleRun }) {
  return (
    <DataTable
      label={t("graph.y")}
      headers={[t("graph.axis.time"), t("graph.axis.y")]}
      rows={periodRows(run, run.periodS, PERIODS, 4, [run.yMm]).map(([timeS = 0, y = 0]) => [
        formatNumber(timeS, 3),
        formatNumber(y, 3),
      ])}
    />
  );
});

interface Props {
  run: RippleRun;
  timeS: number;
  onSeek(timeS: number): void;
}

export function HeightGraph({ run, timeS, onSeek }: Props) {
  return (
    <GraphPanel
      id="y"
      title={t("graph.y")}
      xLabel={t("graph.axis.time")}
      yLabel={t("graph.axis.y")}
      minYTop={0}
      series={[{ color: "var(--series-1)", dash: SOLID, label: t("graph.y"), values: run.yMm }]}
      table={<HeightTable run={run} />}
      {...graphCursor(run, timeS, onSeek)}
    />
  );
}
