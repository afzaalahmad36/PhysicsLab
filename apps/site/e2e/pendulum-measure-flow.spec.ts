// Pendulum Measure mode from first reading to result, and what clears or keeps the readings.
import type { Page } from "@playwright/test";
import { hiddenTruth, type MeasureSetup } from "../src/lib/measurement/pendulum-readings";
import { parseMeasureUrl, serializeMeasureUrl } from "../src/lib/measurement/pendulum-url";
import { expect, test } from "./helpers";

const SETUP: MeasureSetup = {
  seed: 31,
  noise: false,
  mysteryG: true,
  amplitudeDeg: 5,
  oscillations: 10,
};
const LENGTHS = [0.1, 0.5, 0.9, 1.3, 1.7, 2.1, 2.6, 3];

async function openPanel(page: Page, name: "Instrument" | "Data" | "Graph") {
  const tab = page.getByRole("tab", { name });
  if (await tab.count()) await tab.click();
}

async function open(page: Page, setup = SETUP) {
  await page.goto(`/lab/pendulum/${serializeMeasureUrl(setup)}`);
  await expect(page.getByTestId("measure")).toBeVisible();
}

const length = (page: Page) => page.getByRole("spinbutton", { name: "Length L (m)" });
const timeButton = (page: Page) => page.getByRole("button", { name: /^Time \d+ oscillations$/ });
const rows = (page: Page) => page.getByTestId("trials").locator("tbody tr");

async function takeReadings(page: Page, lengths = LENGTHS) {
  await openPanel(page, "Instrument");
  for (const value of lengths) {
    await length(page).fill(String(value));
    await timeButton(page).click();
  }
}

test("without timing error the fit recovers g to within the small-angle error", async ({ page }) => {
  const truth = hiddenTruth(SETUP).gravityMps2;
  await open(page);
  await takeReadings(page);
  await openPanel(page, "Graph");
  await page.getByRole("button", { name: "Fit a line" }).click();
  const text = (await page.getByTestId("fit").textContent()) ?? "";
  expect(text).toMatch(/slope [\d.]+ ± [\d.]+ s²\/m, so g = 4π² \/ slope = [\d.]+ ± [\d.]+ m\/s²/);
  const g = Number(/slope = ([\d.]+) ±/.exec(text)?.[1]);
  // The result is rounded to its uncertainty; the bias itself is about 0.1%.
  expect(Math.abs(g / truth - 1)).toBeLessThan(0.003);
  await page.getByRole("button", { name: "View graph as table" }).click();
  await expect(page.getByTestId("fit-table").locator("tbody tr")).toHaveCount(LENGTHS.length);
  await page.getByRole("button", { name: "Reveal true values" }).click();
  await expect(page.getByTestId("truth")).toContainText(`g = ${truth.toFixed(2)} m/s²`);
  // With no timing error the uncertainty is far below even the 0.1% error of the small-angle
  // formula, so the page rightly says so.
  await expect(page.getByTestId("truth")).toContainText("the model is wrong");
  await expect(page.getByTestId("truth")).toContainText("the period is 0.05% longer and g is 0.10% low");
});

test("too few lengths give a reason, not a result", async ({ page }) => {
  await open(page);
  await takeReadings(page, [1, 1, 2]);
  await openPanel(page, "Graph");
  await page.getByRole("button", { name: "Fit a line" }).click();
  await expect(page.getByTestId("fit")).toHaveText(
    "Take readings at 3 or more different lengths to fit a line.",
  );
  await expect(page.getByRole("button", { name: "Repeat at another amplitude" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Reveal true values" })).toBeDisabled();
});

test("values off the scales cannot be timed, and N is written on the button", async ({ page }) => {
  await open(page);
  for (const bad of ["0.05", "3.5", ""]) {
    await length(page).fill(bad);
    await expect(timeButton(page)).toBeDisabled();
  }
  await length(page).fill("1");
  const amplitude = page.getByRole("spinbutton", { name: "Amplitude θ₀ (degrees)" });
  await amplitude.fill("75");
  await expect(timeButton(page)).toBeDisabled();
  await amplitude.fill("20");
  const count = page.getByRole("spinbutton", { name: "Oscillations to time (N)" });
  await count.fill("5");
  await expect(timeButton(page)).toHaveText("Time 5 oscillations");
  await expect
    .poll(() => parseMeasureUrl(new URL(page.url()).search))
    .toMatchObject({ amplitudeDeg: 20, oscillations: 5 });
  // Enter in the length field times a reading.
  await length(page).press("Enter");
  await expect(page.getByTestId("last-reading")).toContainText("L = 1.000 m, 5 oscillations took");
});

test("readings survive a mode switch; delete, clear and new settings remove them", async ({
  page,
}) => {
  await open(page);
  await takeReadings(page, [0.5, 1, 2]);
  const mode = (name: string) => page.getByRole("radio", { name }).check();
  await mode("Free");
  await expect(page.getByTestId("results")).toBeVisible();
  const controls = page.getByRole("tab", { name: "Controls" });
  if (await controls.count()) await controls.click();
  await mode("Measure");
  await openPanel(page, "Data");
  await expect(rows(page)).toHaveCount(3);

  await page.getByRole("button", { name: "Delete reading 2" }).click();
  await expect(rows(page)).toHaveCount(2);
  await page.getByRole("button", { name: "Clear all" }).click();
  await expect(page.getByText("No readings yet.")).toBeVisible();

  await takeReadings(page, [1]);
  await openPanel(page, "Instrument");
  await page.getByRole("checkbox", { name: "Timing error (reaction time)" }).check();
  await openPanel(page, "Data");
  await expect(page.getByText("No readings yet.")).toBeVisible();
});
