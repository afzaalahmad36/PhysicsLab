// What each graph plots, and the rows of its table view. No rendering here.
import type { MessageKey } from "../../lib/i18n";
import { sampleAt } from "../../lib/playback/sample";
import type { ProjectileRun } from "./run";

export interface GraphSeries {
  labelKey: MessageKey;
  values: Float64Array;
  color: string;
  /** Line dash pattern, so series never differ by colour alone. */
  dash: number[];
}

export type GraphId = "yx" | "xt" | "yt" | "vt";

export interface Graph {
  id: GraphId;
  titleKey: MessageKey;
  xLabelKey: MessageKey;
  yLabelKey: MessageKey;
  x: Float64Array;
  xMax: number;
  series: GraphSeries[];
  /** Where the cursor sits on the x axis at a given time. */
  xAtTime(timeS: number): number;
  /** The time at which the x axis value is reached. */
  timeAtX(x: number): number;
}

// Colour tokens (see globals.css), resolved when a chart is drawn.
const BLUE = "var(--series-1)";
const GREEN = "var(--series-2)";
const ORANGE = "var(--series-3)";
const BLACK = "var(--text)";

export const TABLE_ROWS = 21;

export function buildGraphs(run: ProjectileRun): Record<GraphId, Graph> {
  const { t, xM, yM, vxMps, vyMps, durationS } = run;
  const speed = vxMps.map((vx, i) => Math.hypot(vx, vyMps[i] ?? 0));

  const overTime = (
    id: GraphId,
    titleKey: MessageKey,
    yLabelKey: MessageKey,
    series: GraphSeries[],
  ): Graph => ({
    id,
    titleKey,
    xLabelKey: "graph.axis.time",
    yLabelKey,
    x: t,
    xMax: durationS,
    series,
    xAtTime: (timeS) => timeS,
    timeAtX: (x) => Math.min(durationS, Math.max(0, x)),
  });

  const solid = (labelKey: MessageKey, values: Float64Array): GraphSeries => ({
    labelKey,
    values,
    color: BLUE,
    dash: [],
  });

  return {
    yx: {
      id: "yx",
      titleKey: "graph.yx",
      xLabelKey: "graph.axis.x",
      yLabelKey: "graph.axis.y",
      x: xM,
      xMax: run.results.rangeM,
      series: [solid("graph.series.y", yM)],
      xAtTime: (timeS) => sampleAt(t, xM, timeS),
      // x increases with time (vx is constant and never negative), so it can be inverted.
      timeAtX: (x) => sampleAt(xM, t, x),
    },
    xt: overTime("xt", "graph.xt", "graph.axis.x", [solid("graph.series.x", xM)]),
    yt: overTime("yt", "graph.yt", "graph.axis.y", [solid("graph.series.y", yM)]),
    vt: overTime("vt", "graph.vt", "graph.axis.velocity", [
      { labelKey: "graph.series.speed", values: speed, color: BLACK, dash: [] },
      { labelKey: "graph.series.vx", values: vxMps, color: GREEN, dash: [10, 5] },
      { labelKey: "graph.series.vy", values: vyMps, color: ORANGE, dash: [3, 3] },
    ]),
  };
}

export interface Table {
  headerKeys: MessageKey[];
  rows: number[][];
}

/** Values at evenly spaced times. The y–x graph also lists x. */
export function tableFor(graph: Graph, run: ProjectileRun): Table {
  const count = run.durationS > 0 ? TABLE_ROWS : 1;
  const columns = [
    ...(graph.id === "yx" ? [{ labelKey: "graph.axis.x" as MessageKey, values: run.xM }] : []),
    ...graph.series,
  ];
  const rows = Array.from({ length: count }, (_, i) => {
    const timeS = i === count - 1 ? run.durationS : (i * run.durationS) / (count - 1);
    return [timeS, ...columns.map((column) => sampleAt(run.t, column.values, timeS))];
  });
  return { headerKeys: ["graph.axis.time", ...columns.map((column) => column.labelKey)], rows };
}
