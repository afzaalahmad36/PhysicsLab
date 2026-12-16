// Ripple tank JavaScript budgets (ADR-005, ADR-015). Sizes are gzip level 9; 1 KB = 1000 bytes.
import type { Page } from "@playwright/test";
import { gzipSync } from "node:zlib";
import { SW_REGISTER_SCRIPT } from "../src/lib/sw-register";
import { expect, test } from "./helpers";

const NORMAL_LIMIT = 190_000;
const ALL_CHUNKS = 230_000;
/** Text that only the ripple tank's code contains. */
const RIPPLE_MARKER = "Nodal lines in the tank";

const kb = (bytes: number) => `${(bytes / 1000).toFixed(1)} KB`;
const total = (files: Buffer[]) =>
  files.reduce((sum, body) => sum + gzipSync(body, { level: 9 }).length, 0);

function recordScripts(page: Page) {
  const pending: Promise<Buffer>[] = [];
  page.on("response", (response) => {
    if (!new URL(response.url()).pathname.endsWith(".js")) return;
    const body = response.body();
    body.catch(() => {});
    pending.push(body);
  });
  return () => Promise.all(pending);
}

// Playwright requires the first argument to be a destructuring pattern.
// eslint-disable-next-line no-empty-pattern
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "the same files are served to every viewport");
});

test("ripple tank: JavaScript of a normal visit, and of every chunk", async ({ page }) => {
  const scripts = recordScripts(page);
  await page.goto("/lab/ripple/");
  await page.getByRole("button", { name: "Play" }).click();
  await expect(page.locator("[data-graph] canvas")).toHaveCount(1);
  await page.waitForLoadState("networkidle");
  const normal = await scripts();
  // ADR-009: the registration snippet is inline, so it is added to the scripts downloaded.
  const size = total(normal) + gzipSync(Buffer.from(SW_REGISTER_SCRIPT), { level: 9 }).length;
  console.log(`Ripple, normal visit: ${kb(size)} of ${kb(NORMAL_LIMIT)}`);
  // A measurement that missed the files would pass any budget.
  expect(size).toBeGreaterThan(100_000);
  expect(size).toBeLessThan(NORMAL_LIMIT);
  expect(normal.some((body) => body.includes(RIPPLE_MARKER))).toBe(true);

  await page.getByRole("radio", { name: "Still pattern" }).check();
  await page.getByRole("button", { name: /View as table/ }).click();
  await page.waitForLoadState("networkidle");
  const all = total(await scripts());
  console.log(`Ripple, all chunks: ${kb(all)} of ${kb(ALL_CHUNKS)}`);
  expect(all).toBeLessThan(ALL_CHUNKS);
});

for (const [lab, path] of [
  ["projectile", "/lab/projectile/"],
  ["pendulum", "/lab/pendulum/?mode=free"],
  ["spring-mass", "/lab/spring-mass/"],
  ["waves", "/lab/waves/"],
] as const) {
  test(`the ${lab} lab downloads none of the ripple tank code`, async ({ page }) => {
    const scripts = recordScripts(page);
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    expect((await scripts()).filter((body) => body.includes(RIPPLE_MARKER))).toEqual([]);
  });
}

test("ripple tank: the prediction and Measure chunks are under 25 KB each, and all chunks stay under 230 KB", async ({ page }) => {
  await page.goto("/lab/ripple/");
  await expect(page.getByTestId("timeline")).toBeVisible();
  await page.waitForLoadState("networkidle");
  const before = new Set<string>();
  page.on("response", (response) => {
    if (new URL(response.url()).pathname.endsWith(".js")) before.add(response.url());
  });
  const lateScripts = recordScripts(page);

  await page.getByRole("button", { name: "Start a prediction" }).click();
  await expect(page.getByTestId("prediction")).toBeVisible();
  await page.waitForLoadState("networkidle");
  const prediction = await lateScripts();
  const predictionSize = total(prediction);
  console.log(`Ripple, prediction chunk: ${kb(predictionSize)} of 25.0 KB`);
  expect(prediction.some((body) => body.includes("nodal lines. Wavelength"))).toBe(true);
  expect(predictionSize).toBeLessThan(25_000);

  await page.getByRole("radio", { name: "Measure" }).check();
  await expect(page.getByTestId("measure")).toBeVisible();
  await page.waitForLoadState("networkidle");
  const both = await lateScripts();
  const measureSize = total(both) - predictionSize;
  console.log(`Ripple, Measure chunk: ${kb(measureSize)} of 25.0 KB`);
  expect(both.some((body) => body.includes("Read the position"))).toBe(true);
  expect(measureSize).toBeLessThan(25_000);
});
