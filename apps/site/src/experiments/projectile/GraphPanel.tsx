"use client";

// One graph with its legend and "view as table" toggle.
import { useState } from "react";
import { UPlotChart } from "../../lib/charts/UPlotChart";
import { formatNumber } from "../../lib/format";
import { t } from "../../lib/i18n";
import { tableFor, type Graph } from "./graphs";
import styles from "./lab.module.css";
import type { ProjectileRun } from "./run";

interface Props {
  graph: Graph;
  run: ProjectileRun;
  timeS: number;
  onSeek(timeS: number): void;
}

export function GraphPanel({ graph, run, timeS, onSeek }: Props) {
  const [asTable, setAsTable] = useState(false);
  const title = t(graph.titleKey);
  const table = asTable ? tableFor(graph, run) : null;

  return (
    <figure className={styles.graph} data-graph={graph.id}>
      <figcaption className={styles.graphHeader}>
        <span>{title}</span>
        <button
          type="button"
          aria-pressed={asTable}
          aria-label={t("graph.tableToggleFor", { graph: title })}
          onClick={() => setAsTable(!asTable)}
        >
          {t("graph.tableToggle")}
        </button>
      </figcaption>

      {table ? (
        // Focusable so that keyboard users can scroll it.
        <div className={styles.tableScroll} role="region" aria-label={title} tabIndex={0}>
          <table>
            <thead>
              <tr>
                {table.headerKeys.map((key) => (
                  <th key={key} scope="col">
                    {t(key)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((value, column) => (
                    <td key={column}>{formatNumber(value, 2)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <UPlotChart
            label={title}
            xLabel={t(graph.xLabelKey)}
            yLabel={t(graph.yLabelKey)}
            x={graph.x}
            xMax={graph.xMax}
            series={graph.series}
            cursorX={graph.xAtTime(timeS)}
            onPickX={(x) => onSeek(graph.timeAtX(x))}
          />
          {graph.series.length > 1 && (
            <ul className={styles.legend}>
              {graph.series.map((series) => (
                <li key={series.labelKey}>
                  <svg width="32" height="8" aria-hidden="true">
                    <line
                      x1="0"
                      y1="4"
                      x2="32"
                      y2="4"
                      stroke={series.color}
                      strokeWidth="2.5"
                      strokeDasharray={series.dash.join(" ")}
                    />
                  </svg>
                  {t(series.labelKey)}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </figure>
  );
}
