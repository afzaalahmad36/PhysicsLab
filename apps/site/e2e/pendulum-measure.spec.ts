// Pendulum Measure mode: the hidden-truth lock, the amplitude comparison and the CSV.
import { pendulumExactPeriodS } from "@physicslab/physics-engine";
import type { Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { hiddenTruth, type MeasureSetup } from "../src/lib/measurement/pendulum-readings";
import { serializeMeasureUrl } from "../src/lib/measurement/pendulum-url";
import { expect, test } from "./helpers";

const SETUP: MeasureSetup = {
  seed: 4242,
  noise: true,
  mysteryG: true,
  amplitudeDeg: 5,
  oscillations: 10,
};
const LENGTHS = [0.15, 0.4, 0.8, 1.2, 1.7, 2.1, 2.6, 3];
const TRUE_G = hiddenTruth(SETUP).gravityMps2;

/** The true g and every true period, as the page could write them. */
function secrets(amplitudes: number[]): string[] {
  const periods = amplitudes.flatMap((degrees) =>
    LENGTHS.map((length) => pendulumExactPeriodS(length, TRUE_G, (degrees * Math.PI) / 180)),
  );
  return [
    TRUE_G.toFixed(2),
    ...periods.flatMap((period) => [period.toFixed(3), period.toFixed(4)]),
  ];
}

/** Which of them appear anywhere in the lab's DOM, including attributes. */
async function leaked(page: Page, values: string[]): Promise<string[]> {
  const dom = await page.locator("main").innerHTML();
  return values.filter((v) => new RegExp(`(?<![\\d.])${v.replace(".", "\\.")}(?!\\d)`).test(dom));
}

async function openPanel(page: Page, name: "Instrument" | "Data" | "Graph") {
  const tab = page.getByRole("tab", { name });
  if (await tab.count()) await tab.click();
}

async function open(page: Page, setup = SETUP) {
  await page.goto(`/lab/pendulum/${serializeMeasureUrl(setup)}`);
  await expect(page.getByTestId("measure")).toBeVisible();
}

async function takeReadings(page: Page, lengths = LENGTHS) {
  await openPanel(page, "Instrument");
  const input = page.getByRole("spinbutton", { name: "Length L (m)" });
  for (const length of lengths) {
    await input.fill(String(length));
    await page.getByRole("button", { name: /^Time \d+ oscillations$/ }).click();
  }
}

async function fit(page: Page) {
  await openPanel(page, "Graph");
  await page.getByRole("button", { name: "Fit a line" }).click();
}

const fittedG = async (page: Page, degrees: number) => {
  const text = (await page.getByTestId("fit").textContent()) ?? "";
  const match = new RegExp(`At θ₀ = ${degrees}°: slope ([\\d.]+) .*? = ([\\d.]+) ±`).exec(text);
  expect(match, text).not.toBeNull();
  return { slope: Number(match?.[1]), g: Number(match?.[2]) };
};

test("no true value is in the page until a fit exists and the student reveals", async ({ page }) => {
  // Come from a lab mode that shows the periods, so that nothing of it may linger.
  await page.goto("/lab/pendulum/?mode=free");
  await expect(page.getByTestId("results")).toContainText("Exact period");
  const controls = page.getByRole("tab", { name: "Controls" });
  if (await controls.count()) await controls.click();
  await page.getByRole("radio", { name: "Measure" }).check();
  await expect(page.getByTestId("measure")).toBeVisible();
  for (const id of ["results", "state", "timeline", "announcer"]) {
    await expect(page.getByTestId(id)).toHaveCount(0);
  }
  await expect(page.locator("canvas")).toHaveCount(0);

  await open(page);
  const values = secrets([5]);
  expect(await leaked(page, values)).toEqual([]);
  await takeReadings(page);
  expect(await leaked(page, values)).toEqual([]);
  await openPanel(page, "Data");
  expect(await leaked(page, values)).toEqual([]);
  await openPanel(page, "Graph");
  const reveal = page.getByRole("button", { name: "Reveal true values" });
  await expect(reveal).toBeDisabled();
  await fit(page);
  await page.getByRole("button", { name: "View graph as table" }).click();
  expect(await leaked(page, values)).toEqual([]);
  await expect(page.getByTestId("truth")).toHaveCount(0);

  await reveal.click();
  await expect(page.getByTestId("truth")).toContainText(`g = ${TRUE_G.toFixed(2)} m/s²`);
});

test("repeating at 60° raises the slope, lowers g and says the model is wrong", async ({ page }) => {
  await open(page);
  await takeReadings(page);
  await fit(page);
  const small = await fittedG(page, 5);

  await page.getByRole("button", { name: "Repeat at another amplitude" }).click();
  await openPanel(page, "Instrument");
  await expect(page.getByRole("spinbutton", { name: "Amplitude θ₀ (degrees)" })).toHaveValue("60");
  await takeReadings(page);
  await expect(page.getByRole("spinbutton", { name: "Amplitude θ₀ (degrees)" })).toBeDisabled();
  await openPanel(page, "Graph");
  // Still hidden: the second set has not been revealed.
  expect(await leaked(page, secrets([5, 60]))).toEqual([]);
  await fit(page);
  const large = await fittedG(page, 60);
  expect(large.slope).toBeGreaterThan(1.1 * small.slope);
  expect(large.g).toBeLessThan(0.9 * small.g);
  await expect(page.getByText("Previous set, θ₀ = 5°: filled")).toHaveCount(0);
  await expect(page.getByText("Previous set, θ₀ = 5°: hollow points, dashed line")).toBeVisible();
  await expect(page.getByText("This set, θ₀ = 60°: filled points, solid line")).toBeVisible();

  await page.getByRole("button", { name: "Reveal true values" }).click();
  const truth = page.getByTestId("truth");
  await expect(truth).toContainText("the error bar is precise but the model is wrong");
  await expect(truth.getByText("the model is wrong")).toHaveCount(1);
  await expect(truth).toContainText("at 60° the period is 7.3% longer and g is 13.2% low");
});

test("the CSV holds both sets and no true value, and a link repeats the readings", async ({
  page,
}) => {
  await open(page);
  await takeReadings(page, [0.5, 1, 2]);
  await fit(page);
  await page.getByRole("button", { name: "Repeat at another amplitude" }).click();
  await takeReadings(page, [1]);
  await openPanel(page, "Data");
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download CSV" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe("physicslab-pendulum-4242.csv");
  const csv = await readFile(await download.path(), "utf8");
  expect(csv).toContain("# Random seed: 4242\n");
  expect(csv).toContain("total time (s),period (s),period squared (s^2)\n");
  const rows = csv.split("\n").filter((line) => /^\d/.test(line));
  expect(rows.map((row) => row.split(",")[2])).toEqual(["5", "5", "5", "60"]);
  expect(csv).not.toContain(TRUE_G.toFixed(2));

  const firstRow = rows[0];
  await open(page);
  await takeReadings(page, [0.5]);
  await openPanel(page, "Data");
  await expect(page.getByTestId("trials").locator("tbody tr")).toContainText(
    firstRow?.split(",")[4] ?? "no row",
  );
});
