"use client";

import { springMassMeasureT as t } from "../../../lib/i18n/spring-mass-measure";
import styles from "../../../lib/lab/measure.module.css";
import { periodOf, type Trial } from "../../../lib/measurement/spring-mass-readings";

interface Props {
  trials: readonly Trial[];
  onDelete(number: number): void;
  onClear(): void;
  onDownload(): void;
}

const COLUMNS = [
  "trial",
  "mass",
  "amplitude",
  "oscillations",
  "total",
  "period",
  "periodSquared",
] as const;

const cells = (trial: Trial) => [
  trial.number,
  trial.massKg.toFixed(3),
  trial.amplitudeM.toFixed(2),
  trial.oscillations,
  trial.totalTimeS.toFixed(2),
  periodOf(trial).toFixed(4),
  (periodOf(trial) ** 2).toFixed(4),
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
                    {t(column === "periodSquared" ? "table.periodSquared" : `csv.column.${column}`)}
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
