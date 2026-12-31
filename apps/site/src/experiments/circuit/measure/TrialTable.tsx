"use client";

import { circuitMeasureT as t } from "../../../lib/i18n/circuit-measure";
import styles from "../../../lib/lab/measure.module.css";
import type { Trial } from "../../../lib/measurement/circuit-readings";

interface Props {
  trials: readonly Trial[];
  onDelete(number: number): void;
  onClear(): void;
  onDownload(): void;
}

const COLUMNS = ["set", "voltage", "current"] as const;

const cells = (trial: Trial) => [
  trial.number,
  trial.setVoltageV.toFixed(1),
  trial.voltageV.toFixed(2),
  (1000 * trial.currentA).toFixed(0),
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
                <th scope="col">{t("csv.column.trial")}</th>
                {COLUMNS.map((column) => (
                  <th key={column} scope="col">
                    {t(`table.${column}`)}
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
