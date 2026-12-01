// Tasks A and B end to end, accessibility and narrow screens.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { hiddenTruth, type MeasureSetup, type Task } from "../src/lib/measurement/readings";
import { parseMeasureUrl, serializeMeasureUrl } from "../src/lib/measurement/url";
import { expect, test } from "./helpers";

const HEIGHTS = [10, 20, 35, 55, 80];

async function openMeasure(page: Page, setup: MeasureSetup) {
  await page.goto(`/lab/projectile/${serializeMeasureUrl(setup)}`);
  await expect(page.getByTestId("measure")).toBeVisible();
}

async function openPanel(page: Page, name: "Instrument" | "Data" | "Graph") {
  const tab = page.getByRole("tab", { name });
  if (await tab.count()) await tab.click();
}

async function takeReadings(page: Page, heights: number[], repeats = 1) {
  await openPanel(page, "Instrument");
  const input = page.getByRole("spinbutton", { name: "Launch height h (m)" });
  for (const height of heights) {
    await input.fill(String(height));
    for (let i = 0; i < repeats; i++) {
      await page.getByRole("button", { name: "Take reading" }).click();
    }
  }
}

async function fit(page: Page) {
  await openPanel(page, "Graph");
  await page.getByRole("button", { name: "Fit a line" }).click();
}

/** The value and uncertainty from the plain-text result. */
async function result(page: Page, symbol: "g" | "u") {
  const text = (await page.getByTestId("fit").textContent()) ?? "";
  const match = new RegExp(`${symbol} = ([\\d.]+) ± ([\\d.]+)`).exec(text);
  expect(match, text).not.toBeNull();
  return { value: Number(match?.[1]), uncertainty: Number(match?.[2]), text };
}

const quiet = (task: Task, mysteryG: boolean): MeasureSetup => ({
  seed: 31,
  noise: false,
  mysteryG,
  task,
});

test("task A without timing error recovers g, with the slope in s²/m", async ({ page }) => {
  const setup = quiet("g", true);
  const truth = hiddenTruth(setup).gravityMps2;
  await openMeasure(page, setup);
  await takeReadings(page, HEIGHTS);
  await fit(page);
  const g = await result(page, "g");
  expect(g.text).toMatch(/Slope [\d.]+ ± [\d.]+ s²\/m/);
  // Only the stopwatch's 0.01 s rounding separates them.
  expect(Math.abs(g.value - truth) / truth).toBeLessThan(0.01);
  await page.getByRole("button", { name: "Reveal true values" }).click();
  await expect(page.getByTestId("truth")).toContainText(`g = ${truth.toFixed(2)} m/s²`);
  await expect(page.getByTestId("truth")).not.toContainText("launch speed");
});

test("task B without timing error recovers the speed from t against R", async ({ page }) => {
  const setup = quiet("speed", true);
  const truth = hiddenTruth(setup).speedMps;
  await openMeasure(page, setup);
  await takeReadings(page, HEIGHTS);
  await fit(page);
  await expect(page.getByText("t against R").first()).toBeVisible();
  const u = await result(page, "u");
  expect(u.text).toMatch(/Slope [\d.]+ ± [\d.]+ s\/m/);
  expect(Math.abs(u.value - truth) / truth).toBeLessThan(0.01);
  await page.getByRole("button", { name: "Reveal true values" }).click();
  await expect(page.getByTestId("truth")).toContainText(`u = ${truth.toFixed(1)} m/s`);
  await expect(page.getByTestId("truth")).not.toContainText("True gravity");
});

test("choosing a task applies its preset and starts an empty table", async ({ page }) => {
  await openMeasure(page, { seed: 5, noise: true, mysteryG: false, task: "g" });
  await takeReadings(page, [20]);
  await openPanel(page, "Instrument");
  await expect(page.getByText("Hidden: g, which you are finding")).toBeVisible();
  await expect(page.getByText("take at least 3 readings")).toBeVisible();

  await page.getByRole("radio", { name: "Find the launch speed" }).check();
  await expect(page.getByText("Hidden: the launch speed")).toBeVisible();
  await expect(page.getByRole("checkbox", { name: /Mystery gravity/ })).toBeChecked();
  expect(parseMeasureUrl(new URL(page.url()).search)).toEqual({
    seed: 5,
    noise: true,
    mysteryG: true,
    task: "speed",
  });
  await openPanel(page, "Data");
  await expect(page.getByText("No readings yet.")).toBeVisible();
});

test("the true launch speed stays hidden in task B until revealed", async ({ page }) => {
  const setup: MeasureSetup = { seed: 4242, noise: true, mysteryG: true, task: "speed" };
  const truth = hiddenTruth(setup).speedMps.toFixed(1);
  const shown = new RegExp(`(?<![\\d.])${truth.replace(".", "\\.")}(?!\\d)`);
  const main = () => page.locator("main").innerHTML();
  await openMeasure(page, setup);
  expect(await main()).not.toMatch(shown);
  await takeReadings(page, HEIGHTS);
  expect(await main()).not.toMatch(shown);
  await openPanel(page, "Data");
  expect(await main()).not.toMatch(shown);
  await fit(page);
  // A fitted value may legitimately equal the truth, so only look before the reveal button.
  await expect(page.getByTestId("truth")).toHaveCount(0);
  await page.getByRole("button", { name: "Reveal true values" }).click();
  await expect(page.getByTestId("truth")).toContainText(`u = ${truth} m/s`);
});

for (const task of ["g", "speed"] as const) {
  test(`axe and 360 px: every panel of task ${task}`, async ({ page }) => {
    const check = async (state: string) => {
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
        state,
      ).toEqual([]);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
        state,
      ).toBeLessThanOrEqual(0);
    };

    await openMeasure(page, { seed: 11, noise: true, mysteryG: true, task });
    for (const panel of ["Instrument", "Data", "Graph"] as const) {
      await openPanel(page, panel);
      await check(`${panel}, empty`);
    }
    // Repeats, so every column of the summary table has numbers.
    await takeReadings(page, HEIGHTS, 3);
    await check("Instrument, with a reading");
    await openPanel(page, "Data");
    await check("Data, full");
    await fit(page);
    await expect(page.locator("[data-testid=measure] canvas")).toBeVisible();
    await check("Graph, fitted");
    await page.getByRole("button", { name: "View graph as table" }).click();
    await page.getByRole("button", { name: "Reveal true values" }).click();
    await check("Graph as table, revealed");
  });
}

test("every control has a name, and the panels work from the keyboard", async ({ page }) => {
  await openMeasure(page, { seed: 11, noise: true, mysteryG: false, task: "g" });
  const height = page.getByRole("spinbutton", { name: "Launch height h (m)" });
  await height.fill("25");
  // Enter in the height field takes a reading.
  await height.press("Enter");
  await expect(page.getByTestId("last-reading")).toContainText("height 25.00 m");
  await page.getByRole("slider", { name: "Launch height slider" }).press("ArrowRight");
  await expect(height).toHaveValue("25.5");

  const tab = page.getByRole("tab", { name: "Instrument" });
  if (await tab.count()) {
    await tab.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: "Data" })).toBeFocused();
  }
});
