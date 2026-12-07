// Pendulum JavaScript budgets (ADR-008). Sizes are gzip level 9; 1 KB = 1000 bytes.
import type { Page } from "@playwright/test";
import { gzipSync } from "node:zlib";
import { SW_REGISTER_SCRIPT } from "../src/lib/sw-register";
import { expect, openLab, openTab, test } from "./helpers";

const NORMAL_HARD = 200_000;
const NORMAL_SOFT = 190_000;
const ALL_CHUNKS = 230_000;
/** Text that only one lab's code contains. */
const PENDULUM_MARKER = "raised from {chosen} ms";
const PROJECTILE_MARKER = "Projectile path. Range";

const kb = (bytes: number) => `${(bytes / 1000).toFixed(1)} KB`;
const total = (files: Buffer[]) =>
  files.reduce((sum, body) => sum + gzipSync(body, { level: 9 }).length, 0);

/** Records every script from now on; call the result to wait for the bodies. */
function recordScripts(page: Page) {
  const pending: Promise<Buffer>[] = [];
  page.on("response", (response) => {
    if (!new URL(response.url()).pathname.endsWith(".js")) return;
    const body = response.body();
    // One that arrives after the totals is never awaited, and must not fail the test as it ends.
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

test("pendulum: JavaScript of a normal visit, and of every chunk", async ({ page }) => {
  const scripts = recordScripts(page);
  await page.goto("/lab/pendulum/");
  // A normal visit includes the first question; the graph is locked until it is committed.
  await page.locator('input[value="double"]').check();
  await page.getByRole("button", { name: "Lock in my answer" }).click();
  // The result and the graph stay hidden until the run is played.
  await page.getByRole("button", { name: "Play" }).click();
  await expect(page.locator("[data-graph] canvas")).toHaveCount(1);
  await page.waitForLoadState("networkidle");
  const normal = await scripts();
  // ADR-009: the registration snippet is inline, so it is added to the scripts downloaded.
  const size = total(normal) + gzipSync(Buffer.from(SW_REGISTER_SCRIPT), { level: 9 }).length;
  console.log(`Pendulum, normal visit: ${kb(size)} of ${kb(NORMAL_HARD)} (soft 190 KB)`);
  // A measurement that missed the files would pass any budget.
  expect(size).toBeGreaterThan(100_000);
  expect(size).toBeLessThan(NORMAL_HARD);
  // ADR-008: above the soft limit fails, so that it is reported and not passed over.
  expect(size).toBeLessThan(NORMAL_SOFT);
  expect(normal.some((body) => body.includes(PENDULUM_MARKER))).toBe(true);
  expect(normal.filter((body) => body.includes(PROJECTILE_MARKER))).toEqual([]);

  // Use everything that could pull in another chunk.
  await page.getByRole("radio", { name: "Advanced" }).check();
  await expect(page.locator("[data-graph] canvas")).toHaveCount(2);
  await page.getByRole("button", { name: /View as table: Angle/ }).click();
  await page.getByRole("button", { name: "Play" }).click();
  await page.waitForLoadState("networkidle");
  const all = total(await scripts());
  console.log(`Pendulum, all chunks: ${kb(all)} of ${kb(ALL_CHUNKS)}`);
  expect(all).toBeLessThan(ALL_CHUNKS);
});

test("the projectile lab downloads none of the pendulum's code", async ({ page }) => {
  const scripts = recordScripts(page);
  await openLab(page, "?mode=free");
  await openTab(page, "Graph");
  await expect(page.locator("[data-graph] canvas")).toHaveCount(4);
  await page.waitForLoadState("networkidle");
  const files = await scripts();
  expect(files.some((body) => body.includes(PROJECTILE_MARKER))).toBe(true);
  expect(files.filter((body) => body.includes(PENDULUM_MARKER))).toEqual([]);
});
