// The spring lab's lazy chunks: each under 25 KB, all chunks under 230 KB, and none downloaded before
// it is needed. Sizes are gzip level 9; 1 KB = 1000 bytes.
import type { Page } from "@playwright/test";
import { gzipSync } from "node:zlib";
import { expect, openTab, test } from "./helpers";

const LAZY_CHUNK = 25_000;
const ALL_CHUNKS = 230_000;
/** Text that only one lazy chunk contains. */
const MEASURE_MARKER = "need not pass through the origin";
const PREDICTION_MARKER = "Timed in the simulation";

const kb = (bytes: number) => `${(bytes / 1000).toFixed(1)} KB`;

interface Script {
  path: string;
  body: Buffer;
}
const total = (files: Script[]) =>
  files.reduce((sum, file) => sum + gzipSync(file.body, { level: 9 }).length, 0);
const contains = (files: Script[], marker: string) => files.some((f) => f.body.includes(marker));

/** Records every script from now on; call the result once the network is quiet. */
function recordScripts(page: Page) {
  const pending: Promise<Script>[] = [];
  page.on("response", (response) => {
    const path = new URL(response.url()).pathname;
    if (!path.endsWith(".js")) return;
    const script = response.body().then((body) => ({ path, body }));
    // One that arrives after the totals is never awaited, and must not fail the test as it ends.
    script.catch(() => {});
    pending.push(script);
  });
  return async () => {
    await page.waitForLoadState("networkidle");
    return Promise.all(pending);
  };
}

// eslint-disable-next-line no-empty-pattern
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "the same files are served to every viewport");
});

test("each lazy chunk loads only when needed, and is under its cap", async ({ page }) => {
  const scripts = recordScripts(page);
  await page.goto("/lab/spring-mass/");
  await openTab(page, "Graph");
  await expect(page.locator("[data-graph] canvas")).toHaveCount(1);
  const before = await scripts();
  expect(contains(before, PREDICTION_MARKER)).toBe(false);
  expect(contains(before, MEASURE_MARKER)).toBe(false);

  await page.getByRole("button", { name: "Start a prediction" }).click();
  await expect(page.getByTestId("prediction")).toBeVisible();
  const asked = await scripts();
  const loaded = new Set(before.map((file) => file.path));
  const prediction = asked.filter((file) => !loaded.has(file.path));
  expect(contains(prediction, PREDICTION_MARKER)).toBe(true);
  expect(contains(asked, MEASURE_MARKER)).toBe(false);
  console.log(`Spring-mass, prediction chunk: ${kb(total(prediction))} of ${kb(LAZY_CHUNK)}`);
  expect(total(prediction)).toBeLessThan(LAZY_CHUNK);

  await page.getByRole("radio", { name: "Advanced" }).check();
  await expect(page.locator("[data-graph] canvas")).toHaveCount(3);
  const advanced = await scripts();
  await page.getByRole("radio", { name: "Measure" }).check();
  for (const value of ["0.5", "1", "2"]) {
    await page.getByRole("spinbutton", { name: "Mass m (kg)" }).fill(value);
    await page.getByRole("button", { name: /^Time \d+/ }).click();
  }
  await page.getByRole("button", { name: "Fit a line" }).click();
  await expect(page.locator("[data-testid=measure] canvas")).toBeVisible();
  await page.getByRole("button", { name: "Reveal true values" }).click();

  const all = await scripts();
  const known = new Set(advanced.map((file) => file.path));
  const measure = all.filter((file) => !known.has(file.path));
  expect(contains(measure, MEASURE_MARKER)).toBe(true);
  console.log(`Spring-mass, Measure chunk: ${kb(total(measure))} of ${kb(LAZY_CHUNK)}`);
  console.log(`Spring-mass, all chunks with Measure: ${kb(total(all))} of ${kb(ALL_CHUNKS)}`);
  expect(total(measure)).toBeLessThan(LAZY_CHUNK);
  expect(total(all)).toBeLessThan(ALL_CHUNKS);
});
