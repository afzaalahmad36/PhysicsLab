"use client";

// One graph with its legend and "view as table" toggle.
import { useState, type ReactNode } from "react";
import { UPlotChart, type ChartSeries } from "../charts/UPlotChart";
import { commonT as t } from "../i18n/common";
import styles from "./lab.module.css";

interface Props {
  id: string;
  title: string;
  xLabel: string;
  yLabel: string;
  x: Float64Array;
  xMax: number;
  /** The number of series must not change while mounted. */
  series: (ChartSeries & { label: string })[];
  minYTop?: number | undefined;
  cursorX: number;
  onPickX(x: number): void;
  /** Shown in place of the chart; only rendered when asked for. */
  table: ReactNode;
  /** Lets the student pick which graph to see when the page shows one at a time (see lab.module.css). */
  switcher?: ReactNode;
}

export function GraphPanel({ id, title, series, table, switcher, ...chart }: Props) {
  const [asTable, setAsTable] = useState(false);

  return (
    <figure className={styles.graph} data-graph={id}>
      <figcaption className={styles.graphHeader}>
        <span className={switcher ? styles.graphTitle : undefined}>{title}</span>
        {switcher}
        <button
          type="button"
          aria-pressed={asTable}
          aria-label={t("graph.tableToggleFor", { graph: title })}
          onClick={() => setAsTable(!asTable)}
        >
          {t("graph.tableToggle")}
        </button>
      </figcaption>

      {asTable ? (
        table
      ) : (
        <>
          <div className={styles.chart}>
            <UPlotChart label={title} series={series} {...chart} />
          </div>
          {series.length > 1 && (
            <ul className={styles.legend}>
              {series.map((item) => (
                <li key={item.label}>
                  <svg width="32" height="8" aria-hidden="true">
                    <line
                      x1="0"
                      y1="4"
                      x2="32"
                      y2="4"
                      stroke={item.color}
                      strokeWidth="2.5"
                      strokeDasharray={item.dash.join(" ")}
                    />
                  </svg>
                  {item.label}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </figure>
  );
}
