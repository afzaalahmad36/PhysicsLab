// ADR-004: a lab page downloads under 200 KB of gzipped JavaScript, lazy chunks included.
import { gzipSync } from "node:zlib";
import { expect, openLab, openTab, test } from "./helpers";

const LAB_BUDGET_BYTES = 200_000;
/** Above this, lazy-load the table view and ghost trace before touching the budget. */
const WARNING_BYTES = 190_000;

test("lab page JavaScript is within budget", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "the same files are served to every viewport");
  const downloads: Promise<number>[] = [];
  page.on("response", (response) => {
    if (new URL(response.url()).pathname.endsWith(".js")) {
      downloads.push(response.body().then((body) => gzipSync(body, { level: 9 }).length));
    }
  });

  // Use everything that could pull in another chunk.
  await openLab(page, "?mode=free");
  await openTab(page, "Graph");
  await expect(page.locator("[data-graph] canvas")).toHaveCount(4);
  await page.getByRole("button", { name: /View as table: Velocity/ }).click();
  await page.getByRole("button", { name: "Play" }).click();
  await page.waitForLoadState("networkidle");

  const total = (await Promise.all(downloads)).reduce((sum, size) => sum + size, 0);
  console.log(`Lab page JavaScript: ${(total / 1000).toFixed(1)} KB gzip (budget 200 KB)`);
  if (total > WARNING_BYTES) console.warn("Over 190 KB: see ADR-004 before adding more.");
  // A measurement that missed the files would pass any budget.
  expect(total).toBeGreaterThan(100_000);
  expect(total).toBeLessThan(LAB_BUDGET_BYTES);
});
