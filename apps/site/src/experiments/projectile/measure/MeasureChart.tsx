"use client";

// One set of readings with its fitted line.
import { useMemo } from "react";
import { ScatterChart } from "../../../lib/charts/ScatterChart";

interface Props {
  label: string;
  xLabel: string;
  yLabel: string;
  x: number[];
  y: number[];
  /** The fitted line, if there is one. */
  line: { slope: number; intercept: number } | null;
}

export function MeasureChart({ x, y, line, ...labels }: Props) {
  const sets = useMemo(
    () => [{ x, y, line, pointColor: "var(--text)", lineColor: "var(--series-1)", dash: [] }],
    [x, y, line],
  );
  return <ScatterChart {...labels} sets={sets} />;
}
