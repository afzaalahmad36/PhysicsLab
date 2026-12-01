"use client";

import { measureT } from "../../../lib/i18n/measure";
import type { Trial } from "../../../lib/measurement/readings";
import { summarise } from "../../../lib/measurement/stats";
import styles from "../../../lib/lab/measure.module.css";

interface Props {
  trials: readonly Trial[];
  onDelete(number: number): void;
  onClear(): void;
  onDownload(): void;
}

export function TrialTable({ trials, onDelete, onClear, onDownload }: Props) {
  const heights = [...new Set(trials.map((trial) => trial.heightM))].sort((a, b) => a - b);

  return (
    <>
      <h2>{measureT("table.title")}</h2>
      {trials.length === 0 ? (
        <p>{measureT("table.empty")}</p>
      ) : (
        <div className={styles.scroll} role="region" aria-label={measureT("table.title")} tabIndex={0}>
          <table data-testid="trials">
            <thead>
              <tr>
                {(["trial", "height", "time", "timeSquared", "range"] as const).map((column) => (
                  <th key={column} scope="col">
                    {measureT(`csv.column.${column}`)}
                  </th>
                ))}
                <th scope="col">{measureT("table.delete")}</th>
              </tr>
            </thead>
            <tbody>
              {trials.map((trial) => (
                <tr key={trial.number}>
                  <td>{trial.number}</td>
                  <td>{trial.heightM.toFixed(2)}</td>
                  <td>{trial.timeS.toFixed(2)}</td>
                  <td>{(trial.timeS ** 2).toFixed(4)}</td>
                  <td data-reading="range">{trial.rangeM.toFixed(2)}</td>
                  <td>
                    <button
                      type="button"
                      aria-label={measureT("table.deleteTrial", { trial: trial.number })}
                      onClick={() => onDelete(trial.number)}
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className={styles.row}>
        <button type="button" disabled={trials.length === 0} onClick={onClear}>
          {measureT("table.clear")}
        </button>
        <button type="button" disabled={trials.length === 0} onClick={onDownload}>
          {measureT("table.download")}
        </button>
      </div>

      {heights.length > 0 && (
        <>
          <h2>{measureT("repeats.title")}</h2>
          <div className={styles.scroll} role="region" aria-label={measureT("repeats.title")} tabIndex={0}>
            <table data-testid="repeats">
              <thead>
                <tr>
                  <th scope="col">{measureT("csv.column.height")}</th>
                  {(["n", "mean", "sd", "se", "halfRange"] as const).map((column) => (
                    <th key={column} scope="col">
                      {measureT(`repeats.${column}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {heights.map((height) => {
                  const summary = summarise(
                    trials.filter((t) => t.heightM === height).map((t) => t.timeS),
                  );
                  if (!summary) return null;
                  const spread = (value: number | null) =>
                    value === null ? measureT("repeats.none") : value.toFixed(3);
                  return (
                    <tr key={height}>
                      <th scope="row">{height.toFixed(2)}</th>
                      <td>{summary.n}</td>
                      <td>{summary.mean.toFixed(3)}</td>
                      <td>{spread(summary.sd)}</td>
                      <td>{spread(summary.standardError)}</td>
                      <td>{spread(summary.n < 2 ? null : summary.halfRange)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
