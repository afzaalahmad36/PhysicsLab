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
  // Right-to-left locales put invisible marks round quantities (lib/i18n/isolate.ts). A data file has none.
  return `${lines.join("\n")}\n`.replace(/[\u2066\u2069]/g, "");
}
