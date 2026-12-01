import { formatNumber } from "../../lib/format";
import { t } from "../../lib/i18n";
import { tableFor, type Graph } from "./graphs";
import styles from "../../lib/lab/lab.module.css";
import type { ProjectileRun } from "./run";

/** The numbers behind a graph. */
export function DataTable({ graph, run }: { graph: Graph; run: ProjectileRun }) {
  const { headerKeys, rows } = tableFor(graph, run);
  return (
    // Focusable so that keyboard users can scroll it.
    <div className={styles.tableScroll} role="region" aria-label={t(graph.titleKey)} tabIndex={0}>
      <table>
        <thead>
          <tr>
            {headerKeys.map((key) => (
              <th key={key} scope="col">
                {t(key)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((value, column) => (
                <td key={column}>{formatNumber(value, 2)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
