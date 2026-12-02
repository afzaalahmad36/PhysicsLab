// Static theory page. A server component only, so it ships no JavaScript of its own.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Metadata } from "next";
import { smallAngleTable, theoryValues } from "../../../experiments/pendulum/theory-values";
import { formatNumber } from "../../../lib/format";
import { renderMarkdown } from "../../../lib/content/render";
import { TheoryPage } from "../../../lib/content/TheoryPage";
import { t } from "../../../lib/i18n";
import { theoryT } from "../../../lib/i18n/theory";

/** Where the computed table goes in the text. */
const TABLE_MARK = "<p>[[small-angle-table]]</p>";

const loadPage = async () =>
  renderMarkdown(
    // Content is mirrored per locale (PLAN §8); only English exists so far.
    await readFile(join(process.cwd(), "src/content/en/theory/pendulum.md"), "utf8"),
    theoryValues(),
  );

export async function generateMetadata(): Promise<Metadata> {
  const { frontmatter } = await loadPage();
  return {
    title: `${frontmatter.title} | ${t("app.title")}`,
    alternates: { canonical: "/theory/pendulum/" },
  };
}

function SmallAngleTable() {
  const percent = (fraction: number) => `${formatNumber(100 * fraction, 2)}%`;
  const columns = ["degrees", "radians", "sine", "force", "period"] as const;
  return (
    // Focusable so that a narrow screen can scroll it from the keyboard.
    <div role="region" aria-label={theoryT("theory.table.caption")} tabIndex={0}>
      <table data-testid="small-angle-table">
        <caption>{theoryT("theory.table.caption")}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {theoryT(`theory.table.${column}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {smallAngleTable().map((row) => (
            <tr key={row.degrees}>
              <th scope="row">{row.degrees}°</th>
              <td>{formatNumber(row.radians, 4)}</td>
              <td>{formatNumber(row.sine, 4)}</td>
              <td>{percent(row.forceExcess)}</td>
              <td>{percent(row.periodExcess)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function Page() {
  const { frontmatter, html } = await loadPage();
  const [before, after, ...more] = html.split(TABLE_MARK);
  if (before === undefined || after === undefined || more.length > 0) {
    throw new Error("The pendulum theory text needs exactly one table mark");
  }
  return (
    <TheoryPage
      frontmatter={frontmatter}
      lab={{ href: "/lab/pendulum/", label: theoryT("theory.toPendulumLab") }}
    >
      <article>
        <div dangerouslySetInnerHTML={{ __html: before }} />
        <SmallAngleTable />
        <div dangerouslySetInnerHTML={{ __html: after }} />
      </article>
    </TheoryPage>
  );
}
