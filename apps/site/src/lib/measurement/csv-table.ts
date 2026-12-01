/** The shape of every CSV download: comment lines, a header, then rows. */
export function csvText(
  comments: readonly string[],
  header: readonly string[],
  rows: readonly (readonly string[])[],
): string {
  const lines = [
    ...comments.map((line) => `# ${line}`),
    header.join(","),
    ...rows.map((row) => row.join(",")),
  ];
  return `${lines.join("\n")}\n`;
}
