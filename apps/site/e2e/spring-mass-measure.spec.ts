// Spring-mass Measure mode: the hidden-truth lock, the reveal, the CSV and axe, on both viewports.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import {
  hiddenTruth,
  truePeriodS,
  type MeasureSetup,
} from "../src/lib/measurement/spring-mass-readings";
import { serializeMeasureUrl } from "../src/lib/measurement/spring-mass-url";
import { expect, openTab, test } from "./helpers";

const SETUP: MeasureSetup = {
  seed: 4242,
  noise: true,
  springMass: true,
  amplitudeM: 0.1,
  oscillations: 10,
};
const MASSES = [0.1, 0.4, 0.8, 1.3, 2, 2.8, 3.9, 5];
const TRUE_K = hiddenTruth(SETUP).stiffnessNPerM.toFixed(1);

/** The true k, the spring's mass and every true period, as the page could write them. */
const SECRETS = [
  TRUE_K,
  "0.050",
  ...MASSES.flatMap((mass) => {
    const period = truePeriodS(SETUP, mass);
    return [period.toFixed(3), period.toFixed(4)];
  }),
];

/** Which of them appear anywhere in the lab's DOM, including attributes. */
async function leaked(page: Page): Promise<string[]> {
  const dom = await page.locator("main").innerHTML();
  return SECRETS.filter((v) => new RegExp(`(?<![\\d.])${v.replace(".", "\\.")}(?!\\d)`).test(dom));
}

async function openPanel(page: Page, name: "Instrument" | "Data" | "Graph") {
  const tab = page.getByRole("tab", { name });
  if (await tab.count()) await tab.click();
}

async function open(page: Page, setup = SETUP) {
  await page.goto(`/lab/spring-mass/${serializeMeasureUrl(setup)}`);
  await expect(page.getByTestId("measure")).toBeVisible();
}

async function takeReadings(page: Page, masses = MASSES) {
  await openPanel(page, "Instrument");
  const input = page.getByRole("spinbutton", { name: "Mass m (kg)" });
  for (const mass of masses) {
    await input.fill(String(mass));
    await page.getByRole("button", { name: /^Time \d+ oscillations$/ }).click();
  }
}

async function fit(page: Page) {
  await openPanel(page, "Graph");
  await page.getByRole("button", { name: "Fit a line" }).click();
}

async function axe(page: Page, state: string) {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
      `${state}, ${colorScheme}`,
    ).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: "light" });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    state,
  ).toBeLessThanOrEqual(0);
}

test("no true value is in the page until a fit exists and the student reveals", async ({ page }) => {
  // Come from a lab mode that shows the motion, so that nothing of it may linger.
  await page.goto("/lab/spring-mass/?mode=free");
  await expect(page.getByTestId("results")).toContainText("Period");
  await openTab(page, "Controls");
  await page.getByRole("radio", { name: "Measure" }).check();
  await expect(page.getByTestId("measure")).toBeVisible();
  for (const id of ["results", "state", "timeline", "announcer"]) {
    await expect(page.getByTestId(id)).toHaveCount(0);
  }
  await expect(page.locator("canvas")).toHaveCount(0);

  await open(page);
  await expect(page.getByText("need not pass through the origin")).toBeVisible();
  expect(await leaked(page)).toEqual([]);
  await takeReadings(page);
  expect(await leaked(page)).toEqual([]);
  await openPanel(page, "Data");
  expect(await leaked(page)).toEqual([]);
  await openPanel(page, "Graph");
  const reveal = page.getByRole("button", { name: "Reveal true values" });
  await expect(reveal).toBeDisabled();
  await fit(page);
  await expect(page.getByTestId("fit")).toContainText(/k = 4π² \/ slope = [\d.]+ ± [\d.]+ N\/m/);
  await page.getByRole("button", { name: "View graph as table" }).click();
  expect(await leaked(page)).toEqual([]);
  await expect(page.getByTestId("truth")).toHaveCount(0);

  await reveal.click();
  const truth = page.getByTestId("truth");
  await expect(truth).toContainText(`k = ${TRUE_K} N/m`);
  await expect(truth).toContainText("mₛ = 0.050 kg");
  await expect(truth).toContainText(/Your intercept is -?[\d.]+ ± [\d.]+ s²/);
  await expect(page.getByTestId("implied")).toContainText(
    /(= [\d.]+ ± [\d.]+ kg|cannot be determined from this data)/,
  );
  await expect(truth).toContainText("a third of the spring’s mass");
});

test("without a spring mass the task and the reveal say the line goes through the origin", async ({
  page,
}) => {
  await open(page, { ...SETUP, springMass: false });
  await expect(page.getByText("the line should pass through the origin")).toBeVisible();
  await takeReadings(page, [0.5, 1, 2]);
  await fit(page);
  await page.getByRole("button", { name: "Reveal true values" }).click();
  await expect(page.getByTestId("truth")).toContainText("mₛ = 0.000 kg");
  await expect(page.getByTestId("truth")).toContainText("comes from timing error");
});

test("a spring mass smaller than its uncertainty is not printed", async ({ page }) => {
  await open(page);
  // Three heavy masses close together leave the intercept badly pinned down.
  await takeReadings(page, [4, 4.5, 5]);
  await fit(page);
  await page.getByRole("button", { name: "Reveal true values" }).click();
  await expect(page.getByTestId("implied")).toContainText("cannot be determined from this data");
  await expect(page.getByTestId("implied")).not.toContainText("kg");
});

test("the CSV has the readings and no true value, and a link repeats them", async ({ page }) => {
  await open(page);
  await takeReadings(page, [0.5, 1, 2]);
  await openPanel(page, "Data");
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download CSV" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe("physicslab-spring-mass-4242.csv");
  const csv = await readFile(await download.path(), "utf8");
  expect(csv).toContain("# Random seed: 4242\n");
  expect(csv).toContain("total time (s),period (s),period squared (s^2)\n");
  expect(csv).not.toContain(TRUE_K);
  const rows = csv.split("\n").filter((line) => /^\d/.test(line));
  expect(rows).toHaveLength(3);

  await open(page);
  await takeReadings(page, [0.5]);
  await openPanel(page, "Data");
  await expect(page.getByTestId("trials").locator("tbody tr")).toContainText(
    rows[0]?.split(",")[4] ?? "no row",
  );
});

test("accessibility: every panel, before and after the reveal", async ({ page }) => {
  await open(page);
  await axe(page, "instrument");
  await takeReadings(page, [0.5, 1, 2]);
  await openPanel(page, "Data");
  await axe(page, "data");
  await fit(page);
  await axe(page, "graph");
  await page.getByRole("button", { name: "View graph as table" }).click();
  await page.getByRole("button", { name: "Reveal true values" }).click();
  await axe(page, "revealed, as a table");
});
