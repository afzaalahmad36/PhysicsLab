"use client";

// Displacement of one point of the string against time, and the table behind it.
import { memo } from "react";
import { formatNumber } from "../../lib/format";
import { wavesT as t } from "../../lib/i18n/waves";
import { graphCursor } from "../../lib/lab/cursor";
import { DataTable } from "../../lib/lab/DataTable";
import { GraphPanel } from "../../lib/lab/GraphPanel";
import { periodRows } from "../../lib/lab/rows";
import { PERIODS } from "./definition";
import type { WavesRun } from "./run";

const SOLID: number[] = [];

export const DisplacementTable = memo(function DisplacementTable({ run }: { run: WavesRun }) {
  return (
    <DataTable
      label={t("graph.y", { probe: formatNumber(run.probeM, 2) })}
      headers={[t("graph.axis.time"), t("graph.axis.y")]}
      rows={periodRows(run, run.periodS, PERIODS, 4, [run.yM]).map(([timeS = 0, y = 0]) => [
        formatNumber(timeS, 3),
        formatNumber(y, 3),
      ])}
    />
  );
});

interface Props {
  run: WavesRun;
  timeS: number;
  onSeek(timeS: number): void;
}

export function DisplacementGraph({ run, timeS, onSeek }: Props) {
  return (
    <GraphPanel
      id="y"
      title={t("graph.y", { probe: formatNumber(run.probeM, 2) })}
      xLabel={t("graph.axis.time")}
      yLabel={t("graph.axis.y")}
      minYTop={0}
      series={[
        {
          color: "var(--series-1)",
          dash: SOLID,
          label: t("graph.y", { probe: formatNumber(run.probeM, 2) }),
          values: run.yM,
        },
      ]}
      table={<DisplacementTable run={run} />}
      {...graphCursor(run, timeS, onSeek)}
    />
  );
}
