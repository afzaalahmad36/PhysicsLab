"use client";

import { measureT } from "../../../lib/i18n/pendulum-measure";
import styles from "../../../lib/lab/measure.module.css";
import { periodOf, type Trial } from "../../../lib/measurement/pendulum-readings";
import type { MeasureState } from "./memory";

interface Props {
  state: MeasureState;
  onDelete(number: number): void;
  onClear(): void;
  onDownload(): void;
}

const COLUMNS = ["trial", "length", "oscillations", "total", "period", "periodSquared"] as const;

const cells = (trial: Trial) => [
  trial.number,
  trial.lengthM.toFixed(3),
  trial.oscillations,
  trial.totalTimeS.toFixed(2),
  periodOf(trial).toFixed(4),
  (periodOf(trial) ** 2).toFixed(4),
];

export function TrialTable({ state, onDelete, onClear, onDownload }: Props) {
  const { session, previous, setup } = state;
  const title = measureT("table.title", { amplitude: setup.amplitudeDeg });
  const empty = session.trials.length === 0 && !previous;

  return (
    <>
      <h2>{title}</h2>
      {session.trials.length === 0 ? (
        <p>{measureT("table.empty")}</p>
      ) : (
        <div className={styles.scroll} role="region" aria-label={title} tabIndex={0}>
          <table data-testid="trials">
            <thead>
              <tr>
                {COLUMNS.map((column) => (
                  <th key={column} scope="col">
                    {measureT(
                      column === "periodSquared" ? "table.periodSquared" : `csv.column.${column}`,
                    )}
                  </th>
                ))}
                <th scope="col">{measureT("table.delete")}</th>
              </tr>
            </thead>
            <tbody>
              {session.trials.map((trial) => (
                <tr key={trial.number}>
                  {cells(trial).map((value, column) => (
                    <td key={column}>{value}</td>
                  ))}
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
      {previous && (
        <p>
          {measureT("table.previous", {
            n: previous.trials.length,
            amplitude: previous.amplitudeDeg,
          })}
        </p>
      )}
      <div className={styles.row}>
        <button type="button" disabled={empty} onClick={onClear}>
          {measureT("table.clear")}
        </button>
        <button type="button" disabled={empty} onClick={onDownload}>
          {measureT("table.download")}
        </button>
      </div>
    </>
  );
}
