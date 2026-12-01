import { readFile } from "node:fs/promises";
import type { Page } from "@playwright/test";
import { toCsv } from "../src/lib/measurement/csv";
import {
  addTrial,
  EMPTY_SESSION,
  hiddenTruth,
  takeReading,
  trueFlight,
  type MeasureSetup,
} from "../src/lib/measurement/readings";
import { serializeMeasureUrl } from "../src/lib/measurement/url";
import { expect, openLab, openTab, test } from "./helpers";

const HEIGHTS = [20, 30, 45];
const setup: MeasureSetup = { seed: 4242, noise: true, mysteryG: false, task: "g" };

async function openMeasure(page: Page, options: MeasureSetup = setup) {
  await page.goto(`/lab/projectile/${serializeMeasureUrl(options)}`);
  await expect(page.getByTestId("measure")).toBeVisible();
}

async function openPanel(page: Page, name: "Instrument" | "Data" | "Graph") {
  const tab = page.getByRole("tab", { name });
  if (await tab.count()) await tab.click();
}

async function takeReadings(page: Page, heights: number[]) {
  await openPanel(page, "Instrument");
  for (const height of heights) {
    await page.getByRole("spinbutton", { name: "Launch height h (m)" }).fill(String(height));
    await page.getByRole("button", { name: "Take reading" }).click();
    await expect(page.getByTestId("last-reading")).toContainText(`height ${height.toFixed(2)} m`);
  }
}

/** The true values for these heights, as the page would print them. */
function secrets(options: MeasureSetup) {
  const flights = HEIGHTS.map((h) => trueFlight(options, h));
  return {
    times: flights.flatMap((f) => [f.timeS.toFixed(2), f.timeS.toFixed(3)]),
    ranges: flights.map((f) => f.rangeM.toFixed(2)),
    gravity: [hiddenTruth(options).gravityMps2.toFixed(2)],
  };
}

/** Which values appear in the DOM, optionally ignoring the tape readings (the true range). */
async function leaked(page: Page, values: string[], ignoreTape = false): Promise<string[]> {
  const dom = await page.locator("main").evaluate((main, ignore) => {
    const copy = main.cloneNode(true) as HTMLElement;
    if (ignore) for (const node of copy.querySelectorAll('[data-reading="range"]')) node.remove();
    return copy.innerHTML;
  }, ignoreTape);
  return values.filter((v) => new RegExp(`(?<![\\d.])${v.replace(".", "\\.")}(?!\\d)`).test(dom));
}

async function expectNoLabResults(page: Page) {
  for (const id of ["results", "state", "timeline", "velocity-vector", "truth"]) {
    await expect(page.getByTestId(id)).toHaveCount(0);
  }
  await expect(page.locator("[data-graph]")).toHaveCount(0);
}

for (const mysteryG of [false, true]) {
  test(`no true value is in the DOM until revealed (mystery g: ${mysteryG})`, async ({ page }) => {
    const options = { ...setup, mysteryG };
    const { times, ranges, gravity } = secrets(options);
    // The check below would be meaningless if a noisy reading happened to equal a true time.
    for (const height of HEIGHTS) {
      expect(times).not.toContain(takeReading(options, height, 0).timeS.toFixed(2));
    }

    await openMeasure(page, options);
    for (const panel of ["Instrument", "Data", "Graph"] as const) {
      await openPanel(page, panel);
      await expectNoLabResults(page);
      expect(await leaked(page, [...times, ...ranges, ...gravity])).toEqual([]);
    }
    await openPanel(page, "Graph");
    await expect(page.getByRole("button", { name: "Reveal true values" })).toBeDisabled();

    await takeReadings(page, HEIGHTS);
    for (const panel of ["Instrument", "Data", "Graph"] as const) {
      await openPanel(page, panel);
      expect(await leaked(page, [...times, ...gravity])).toEqual([]);
      // The range is known only through the tape readings.
      expect(await leaked(page, ranges, true)).toEqual([]);
    }
    await openPanel(page, "Graph");
    await expect(page.getByRole("button", { name: "Reveal true values" })).toBeDisabled();
    await page.getByRole("button", { name: "Fit a line" }).click();
    await expect(page.getByTestId("fit")).toContainText("Slope");
    await page.getByRole("button", { name: "View graph as table" }).click();
    await expectNoLabResults(page);
    expect(await leaked(page, [...times, ...gravity])).toEqual([]);

    await page.getByRole("button", { name: "Reveal true values" }).click();
    await expect(page.getByTestId("truth")).toContainText(`g = ${gravity[0]} m/s²`);
    // The check itself works: once revealed, the values are found.
    expect(await leaked(page, [...times, ...gravity])).not.toEqual([]);
  });
}

test("a shared link reproduces the same readings", async ({ page, context }) => {
  await openMeasure(page);
  await takeReadings(page, HEIGHTS);
  await openPanel(page, "Data");
  const table = await page.getByTestId("trials").textContent();
  expect(new URL(page.url()).search).toBe(serializeMeasureUrl(setup));

  const copy = await context.newPage();
  await openMeasure(copy);
  // Another order gives the same reading at each height.
  await takeReadings(copy, HEIGHTS);
  await openPanel(copy, "Data");
  await expect(copy.getByTestId("trials")).toHaveText(table ?? "");
});

test("downloads the CSV of the readings", async ({ page }) => {
  await openMeasure(page);
  await takeReadings(page, HEIGHTS);
  await openPanel(page, "Data");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Download CSV" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("physicslab-measurements-4242.csv");
  const expected = HEIGHTS.reduce((s, h) => addTrial(s, setup, h), EMPTY_SESSION).trials;
  expect(await readFile(await download.path(), "utf8")).toBe(toCsv(setup, expected));
});

test("delete, clear, bad heights and too few heights", async ({ page }) => {
  await openMeasure(page);
  await takeReadings(page, [20, 20]);
  await openPanel(page, "Graph");
  await page.getByRole("button", { name: "Fit a line" }).click();
  await expect(page.getByTestId("fit")).toContainText("3 or more different heights");
  await expect(page.getByRole("button", { name: "Reveal true values" })).toBeDisabled();

  await openPanel(page, "Data");
  await expect(page.getByTestId("repeats")).toContainText("2");
  await page.getByRole("button", { name: "Delete trial 1" }).click();
  await expect(page.getByTestId("trials").locator("tbody tr")).toHaveCount(1);
  await page.getByRole("button", { name: "Clear all" }).click();
  await expect(page.getByTestId("trials")).toHaveCount(0);

  await openPanel(page, "Instrument");
  await page.getByRole("spinbutton", { name: "Launch height h (m)" }).fill("2");
  await expect(page.getByRole("button", { name: "Take reading" })).toBeDisabled();
});

test("measure mode has no questions or challenges, and keeps readings across modes", async ({
  page,
}) => {
  await openLab(page, "");
  await openTab(page, "Controls");
  // While a question is pending on a phone, the mode switch is still reachable here.
  await page.getByRole("radio", { name: "Measure" }).check();
  await expect(page.getByTestId("measure")).toBeVisible();
  await expect(page.getByTestId("prediction")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Challenges" })).toHaveCount(0);
  await expect(page).toHaveURL(/mode=measure&seed=\d+/);
  await expect(page).not.toHaveURL(/speedMps|gravityMps2/);

  await takeReadings(page, [20]);
  await page.getByRole("radio", { name: "Free" }).check();
  await expect(page.getByTestId("results")).toBeVisible();
  await expect(page).toHaveURL(/mode=free/);
  await openTab(page, "Controls");
  await page.getByRole("radio", { name: "Measure" }).check();
  await openPanel(page, "Data");
  await expect(page.getByTestId("trials").locator("tbody tr")).toHaveCount(1);
});
