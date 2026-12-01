import styles from "./lab.module.css";

interface Props {
  /** Names the scrolling region. */
  label: string;
  headers: readonly string[];
  rows: readonly (readonly string[])[];
}

/** The numbers behind a graph, already formatted. */
export function DataTable({ label, headers, rows }: Props) {
  return (
    // Focusable so that keyboard users can scroll it.
    <div className={styles.tableScroll} role="region" aria-label={label} tabIndex={0}>
      <table>
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header} scope="col">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((value, column) => (
                <td key={column}>{value}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
