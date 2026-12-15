"use client";

import { wavesMeasureT as t } from "../../../lib/i18n/waves-measure";
import styles from "../../../lib/lab/measure.module.css";
import type { Trial } from "../../../lib/measurement/waves-readings";

interface Props {
  trials: readonly Trial[];
  onDelete(number: number): void;
  onClear(): void;
  onDownload(): void;
}

const COLUMNS = ["trial", "tension", "length", "harmonic", "frequency", "frequencySquared"] as const;

const cells = (trial: Trial) => [
  trial.number,
  trial.tensionN.toFixed(1),
  trial.lengthM.toFixed(2),
  trial.harmonic,
  trial.frequencyHz.toFixed(2),
  (trial.frequencyHz ** 2).toFixed(2),
];

export function TrialTable({ trials, onDelete, onClear, onDownload }: Props) {
  const title = t("table.title");
  const empty = trials.length === 0;

  return (
    <>
      <h2>{title}</h2>
      {empty ? (
        <p>{t("table.empty")}</p>
      ) : (
        <div className={styles.scroll} role="region" aria-label={title} tabIndex={0}>
          <table data-testid="trials">
            <thead>
              <tr>
                {COLUMNS.map((column) => (
                  <th key={column} scope="col">
                    {t(column === "frequencySquared" ? "table.frequencySquared" : `csv.column.${column}`)}
                  </th>
                ))}
                <th scope="col">{t("table.delete")}</th>
              </tr>
            </thead>
            <tbody>
              {trials.map((trial) => (
                <tr key={trial.number}>
                  {cells(trial).map((value, column) => (
                    <td key={column}>{value}</td>
                  ))}
                  <td>
                    <button
                      type="button"
                      aria-label={t("table.deleteTrial", { trial: trial.number })}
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
        <button type="button" disabled={empty} onClick={onClear}>
          {t("table.clear")}
        </button>
        <button type="button" disabled={empty} onClick={onDownload}>
          {t("table.download")}
        </button>
      </div>
    </>
  );
}
