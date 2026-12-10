// Spring-mass JavaScript budgets (ADR-013). Sizes are gzip level 9; 1 KB = 1000 bytes.
import type { Page } from "@playwright/test";
import { gzipSync } from "node:zlib";
import { SW_REGISTER_SCRIPT } from "../src/lib/sw-register";
import { expect, openLab, openTab, showGraph, test } from "./helpers";

const NORMAL_LIMIT = 190_000;
const ALL_CHUNKS = 230_000;
/** Text that only one lab's code contains. */
const SPRING_MARKER = "m from equilibrium";
const PENDULUM_ONLY = "Small angle (dashed)";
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

test("spring-mass: JavaScript of a normal visit, and of every chunk", async ({ page }) => {
  const scripts = recordScripts(page);
  await page.goto("/lab/spring-mass/");
  await page.getByRole("button", { name: "Play" }).click();
  await expect(page.locator("[data-graph] canvas")).toHaveCount(1);
  await page.waitForLoadState("networkidle");
  const normal = await scripts();
  // ADR-009: the registration snippet is inline, so it is added to the scripts downloaded.
  const size = total(normal) + gzipSync(Buffer.from(SW_REGISTER_SCRIPT), { level: 9 }).length;
  console.log(`Spring-mass, normal visit: ${kb(size)} of ${kb(NORMAL_LIMIT)}`);
  // A measurement that missed the files would pass any budget.
  expect(size).toBeGreaterThan(100_000);
  expect(size).toBeLessThan(NORMAL_LIMIT);
  expect(normal.some((body) => body.includes(SPRING_MARKER))).toBe(true);
  expect(normal.filter((body) => body.includes(PENDULUM_ONLY))).toEqual([]);
  expect(normal.filter((body) => body.includes(PROJECTILE_MARKER))).toEqual([]);

  // Use everything that could pull in another chunk.
  await page.getByRole("radio", { name: "Advanced" }).check();
  await expect(page.locator("[data-graph] canvas")).toHaveCount(3);
  await showGraph(page, "Energy against time");
  await page.getByRole("button", { name: /View as table: Energy/ }).click();
  await page.waitForLoadState("networkidle");
  const all = total(await scripts());
  console.log(`Spring-mass, all chunks: ${kb(all)} of ${kb(ALL_CHUNKS)}`);
  expect(all).toBeLessThan(ALL_CHUNKS);
});

for (const [lab, path, marker] of [
  ["projectile", "", PROJECTILE_MARKER],
  ["pendulum", "/lab/pendulum/?mode=free", PENDULUM_ONLY],
] as const) {
  test(`the ${lab} lab downloads none of the spring-mass code`, async ({ page }) => {
    const scripts = recordScripts(page);
    if (path) await page.goto(path);
    else await openLab(page, "?mode=free");
    await openTab(page, "Graph");
    await expect(page.locator("[data-graph] canvas").first()).toBeVisible();
    await page.waitForLoadState("networkidle");
    const files = await scripts();
    expect(files.some((body) => body.includes(marker))).toBe(true);
    expect(files.filter((body) => body.includes(SPRING_MARKER))).toEqual([]);
  });
}
