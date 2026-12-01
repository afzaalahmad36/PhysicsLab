"use client";

import { t } from "../../lib/i18n";
import { GraphPanel as SharedGraphPanel } from "../../lib/lab/GraphPanel";
import { DataTable } from "./DataTable";
import type { Graph } from "./graphs";
import type { ProjectileRun } from "./run";

interface Props {
  graph: Graph;
  run: ProjectileRun;
  timeS: number;
  onSeek(timeS: number): void;
}

export function GraphPanel({ graph, run, timeS, onSeek }: Props) {
  return (
    <SharedGraphPanel
      id={graph.id}
      title={t(graph.titleKey)}
      xLabel={t(graph.xLabelKey)}
      yLabel={t(graph.yLabelKey)}
      x={graph.x}
      xMax={graph.xMax}
      series={graph.series.map((series) => ({ ...series, label: t(series.labelKey) }))}
      cursorX={graph.xAtTime(timeS)}
      onPickX={(x) => onSeek(graph.timeAtX(x))}
      table={<DataTable graph={graph} run={run} />}
    />
  );
}
