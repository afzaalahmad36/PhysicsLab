import { memo } from "react";
import { formatNumber } from "../../lib/format";
import { t } from "../../lib/i18n";
import { DataTable as SharedDataTable } from "../../lib/lab/DataTable";
import { tableFor, type Graph } from "./graphs";
import type { ProjectileRun } from "./run";

/** The numbers behind a projectile graph. Memoised, so that playback does not rebuild them. */
export const DataTable = memo(function DataTable({
  graph,
  run,
}: {
  graph: Graph;
  run: ProjectileRun;
}) {
  const { headerKeys, rows } = tableFor(graph, run);
  return (
    <SharedDataTable
      label={t(graph.titleKey)}
      headers={headerKeys.map((key) => t(key))}
      rows={rows.map((row) => row.map((value) => formatNumber(value, 2)))}
    />
  );
});
