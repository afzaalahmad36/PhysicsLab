"use client";

import { rippleMeasureT as t } from "../../../lib/i18n/ripple-measure";
import styles from "../../../lib/lab/measure.module.css";
import { pathsFor } from "../../../lib/measurement/ripple-points";
import type { Trial } from "../../../lib/measurement/ripple-readings";

interface Props {
  trials: readonly Trial[];
  onDelete(number: number): void;
  onClear(): void;
  onDownload(): void;
}

const COLUMNS = ["trial", "order", "x", "r1", "r2", "pathDifference"] as const;

const cm = (valueM: number, decimals: number) => (100 * valueM).toFixed(decimals);

const cells = (trial: Trial) => {
  const paths = pathsFor(trial);
  return [
    trial.number,
    trial.order,
    cm(trial.xM, 1),
    cm(paths.distance1M, 3),
    cm(paths.distance2M, 3),
    cm(paths.pathDifferenceM, 3),
  ];
};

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
                    {t(column === "trial" ? "csv.column.trial" : `table.${column}`)}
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
