// JavaScript and HTML budgets (ADR-005). Sizes are gzip level 9; 1 KB = 1000 bytes.
import type { Page, Response } from "@playwright/test";
import { gzipSync } from "node:zlib";
import { SW_REGISTER_SCRIPT } from "../src/lib/sw-register";
import { expect, openLab, openTab, showGraph, test } from "./helpers";

const LAB_NORMAL_HARD = 200_000;
const LAB_NORMAL_SOFT = 190_000;
const LAB_ALL_CHUNKS = 230_000;
const THEORY_JS = 150_000;
const THEORY_HTML_SOFT = 100_000;
/** Text that only the lazy challenges chunk contains. */
const CHALLENGE_MARKER = "Farthest from a cliff";
/** Text that only the lazy Measure chunk contains. */
const MEASURE_MARKER = "Mystery gravity";
const MEASURE_CHUNK = 25_000;

const kb = (bytes: number) => `${(bytes / 1000).toFixed(1)} KB`;
const gzipped = (body: Buffer) => gzipSync(body, { level: 9 }).length;
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const path = (response: Response) => new URL(response.url()).pathname;

/** Records every response from now on; call the result to wait for the bodies. */
function record(page: Page) {
  const pending: Promise<{ path: string; body: Buffer }>[] = [];
  page.on("response", (response) => {
    const body = response.body().then((body) => ({ path: path(response), body }));
    // A response that arrives after the totals (the icon can) is never awaited, and must not fail
    // the test when it ends. An awaited body still rejects through `pending`.
    body.catch(() => {});
    pending.push(body);
  });
  return () => Promise.all(pending);
}

const scripts = (files: { path: string; body: Buffer }[]) =>
  files.filter((file) => file.path.endsWith(".js"));
const total = (files: { body: Buffer }[]) => sum(files.map((file) => gzipped(file.body)));

// Playwright requires the first argument to be a destructuring pattern.
// eslint-disable-next-line no-empty-pattern
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "the same files are served to every viewport");
});

test("lab: JavaScript of a normal visit", async ({ page }) => {
  const files = record(page);
  // A normal visit: the bare Guided URL, with the graph chunk loaded. The graph is locked until
  // the first prediction is committed.
  await openLab(page, "");
  await page.locator('input[value="x4"]').check();
  await page.getByRole("button", { name: "Lock in my answer" }).click();
  // The result and the graph stay hidden until the run is played.
  await page.getByRole("button", { name: "Play" }).click();
  await expect(page.locator("[data-graph] canvas")).toHaveCount(1);
  await page.waitForLoadState("networkidle");

  const js = scripts(await files());
  // Only the challenges chunk may be left out of a normal visit (ADR-005), so it must not be
  // downloaded here.
  expect(js.filter((file) => file.body.includes(CHALLENGE_MARKER))).toEqual([]);
  expect(js.filter((file) => file.body.includes(MEASURE_MARKER))).toEqual([]);
  // ADR-009: the registration snippet is inline, so it is added to the scripts downloaded.
  const size = total(js) + gzipped(Buffer.from(SW_REGISTER_SCRIPT));
  console.log(`Lab, normal visit: ${kb(size)} of ${kb(LAB_NORMAL_HARD)} (soft 190 KB)`);
  // A measurement that missed the files would pass any budget.
  expect(size).toBeGreaterThan(100_000);
  expect(size).toBeLessThan(LAB_NORMAL_HARD);
  // ADR-008: above the soft limit fails, so that it is reported and not passed over.
  expect(size).toBeLessThan(LAB_NORMAL_SOFT);
});

test("lab: JavaScript of every chunk", async ({ page }) => {
  const files = record(page);
  // Use everything that could pull in another chunk.
  await openLab(page, "?mode=free");
  await openTab(page, "Graph");
  await expect(page.locator("[data-graph] canvas")).toHaveCount(4);
  await showGraph(page, "Velocity against time");
  await page.getByRole("button", { name: /View as table: Velocity/ }).click();
  await page.getByRole("button", { name: "Play" }).click();
  await page.getByRole("button", { name: "Challenges" }).click();
  await page.getByRole("button", { name: CHALLENGE_MARKER }).click();
  await page.getByRole("radio", { name: "Measure" }).check();
  await expect(page.getByTestId("measure")).toBeVisible();
  await page.waitForLoadState("networkidle");

  const js = scripts(await files());
  const lazy = js.filter((file) => file.body.includes(CHALLENGE_MARKER));
  expect(lazy.length).toBeGreaterThan(0);
  console.log(`Lab, challenges chunk: ${kb(total(lazy))}`);
  const size = total(js);
  console.log(`Lab, all chunks: ${kb(size)} of ${kb(LAB_ALL_CHUNKS)}`);
  expect(size).toBeGreaterThan(100_000);
  expect(size).toBeLessThan(LAB_ALL_CHUNKS);
});

test("theory page: JavaScript, HTML, CSS and fonts", async ({ page }) => {
  const files = record(page);
  await page.goto("/theory/projectile/");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle");
  const all = await files();

  const js = scripts(all);
  const html = total(all.filter((file) => file.path === "/theory/projectile/"));
  const css = all.filter((file) => file.path.endsWith(".css"));
  const katexCss = css.filter((file) => file.path.startsWith("/katex/"));
  const fonts = all.filter((file) => /\.(woff2?|ttf)$/.test(file.path));

  console.log(`Theory, JavaScript: ${kb(total(js))} of ${kb(THEORY_JS)}`);
  console.log(`Theory, HTML: ${kb(html)} (soft 100 KB)`);
  console.log(`Theory, CSS: ${kb(total(css))}, of which KaTeX ${kb(total(katexCss))}`);
  // woff2 is already compressed, so fonts are reported as they are.
  console.log(
    `Theory, fonts: ${fonts.length} files, ${kb(sum(fonts.map((f) => f.body.length)))} (` +
      fonts.map((f) => `${f.path.split("/").pop()} ${kb(f.body.length)}`).join(", ") +
      ")",
  );
  if (html > THEORY_HTML_SOFT) console.warn("Theory HTML is over its soft target.");

  expect(total(js)).toBeGreaterThan(100_000);
  expect(total(js)).toBeLessThan(THEORY_JS);
  expect(html).toBeGreaterThan(0);
  // Maths is rendered at build time: no KaTeX JavaScript, and woff2 only.
  expect(js.filter((file) => file.body.includes("KaTeX")).map((file) => file.path)).toEqual([]);
  expect(katexCss).toHaveLength(1);
  expect(fonts.length).toBeGreaterThan(0);
  expect(fonts.every((file) => file.path.endsWith(".woff2"))).toBe(true);
});

test("lab: the Measure chunk is under its cap", async ({ page }) => {
  const files = record(page);
  // Everything the other modes need first, including the graph library.
  await openLab(page, "?mode=free");
  await expect(page.locator("[data-graph] canvas")).toHaveCount(4);
  await page.waitForLoadState("networkidle");
  const before = new Set(scripts(await files()).map((file) => file.path));

  // Use all of Measure mode, so that every chunk it needs is fetched.
  await page.getByRole("radio", { name: "Measure" }).check();
  const height = page.getByRole("spinbutton", { name: "Launch height h (m)" });
  for (const value of ["10", "20", "30"]) {
    await height.fill(value);
    await page.getByRole("button", { name: "Take reading" }).click();
  }
  await page.getByRole("button", { name: "Fit a line" }).click();
  await page.getByRole("button", { name: "Reveal true values" }).click();
  await page.waitForLoadState("networkidle");

  const measure = scripts(await files()).filter((file) => !before.has(file.path));
  expect(measure.some((file) => file.body.includes(MEASURE_MARKER))).toBe(true);
  const size = total(measure);
  console.log(`Lab, Measure chunk: ${kb(size)} of ${kb(MEASURE_CHUNK)}`);
  expect(size).toBeLessThan(MEASURE_CHUNK);
});
