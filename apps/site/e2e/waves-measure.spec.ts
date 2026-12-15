// Waves Measure mode: the hidden-truth lock, the reveal, the CSV and axe, on both viewports.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { hiddenTruth, trueFrequencyHz, type MeasureSetup } from "../src/lib/measurement/waves-readings";
import { serializeMeasureUrl } from "../src/lib/measurement/waves-url";
import { expect, openTab, test } from "./helpers";

const SETUP: MeasureSetup = { seed: 4242, noise: true, lengthM: 1, harmonic: 1 };
const TENSIONS = [2, 6, 10, 16, 24, 32, 42, 50];
const TRUE_MU = hiddenTruth(SETUP).linearDensityKgPerM;

/** The true mass per metre and every true frequency, as the page could write them. */
const SECRETS = [
  TRUE_MU.toFixed(4),
  TRUE_MU.toFixed(3),
  ...TENSIONS.flatMap((tension) => {
    const f = trueFrequencyHz(SETUP, tension);
    return [f.toFixed(3), f.toFixed(4)];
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
  await page.goto(`/lab/waves/${serializeMeasureUrl(setup)}`);
  await expect(page.getByTestId("measure")).toBeVisible();
}

async function takeReadings(page: Page, tensions = TENSIONS) {
  await openPanel(page, "Instrument");
  const input = page.getByRole("spinbutton", { name: "Tension T (N)" });
  for (const tension of tensions) {
    await input.fill(String(tension));
    await page.getByRole("button", { name: "Find the resonance" }).click();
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
  // Come from a lab mode that shows the wave, so that nothing of it may linger.
  await page.goto("/lab/waves/?mode=standing");
  await expect(page.getByTestId("results")).toContainText("Harmonic");
  await openTab(page, "Controls");
  await page.getByRole("radio", { name: "Measure" }).check();
  await expect(page.getByTestId("measure")).toBeVisible();
  for (const id of ["results", "state", "timeline", "announcer"]) {
    await expect(page.getByTestId(id)).toHaveCount(0);
  }
  await expect(page.locator("canvas")).toHaveCount(0);

  await open(page);
  expect(await leaked(page)).toEqual([]);
  await takeReadings(page);
  expect(await leaked(page)).toEqual([]);
  await openPanel(page, "Data");
  expect(await leaked(page)).toEqual([]);
  await openPanel(page, "Graph");
  const reveal = page.getByRole("button", { name: "Reveal the true value" });
  await expect(reveal).toBeDisabled();
  await fit(page);
  await expect(page.getByTestId("fit")).toContainText(/= 1² \/ \(4 × 1² × slope\) = [\d.]+ ± [\d.]+ kg\/m/);
  await page.getByRole("button", { name: "View graph as table" }).click();
  expect(await leaked(page)).toEqual([]);
  await expect(page.getByTestId("truth")).toHaveCount(0);

  await reveal.click();
  const truth = page.getByTestId("truth");
  await expect(truth).toContainText(`μ = ${TRUE_MU.toFixed(4)} kg/m`);
  await expect(truth).toContainText(/Your μ = [\d.]+ ± [\d.]+ kg\/m is [\d.]+% (above|below)/);
  await expect(page.getByTestId("intercept-note")).toContainText(/Your intercept is -?[\d.]+ ± [\d.]+ Hz²/);
});

test("without reading error the fitted value is within 1% of the true one", async ({ page }) => {
  await open(page, { ...SETUP, noise: false });
  await takeReadings(page);
  await fit(page);
  await page.getByRole("button", { name: "Reveal the true value" }).click();
  const text = (await page.getByTestId("truth").textContent()) ?? "";
  const percent = Number(/is ([\d.]+)% (above|below)/.exec(text)?.[1]);
  expect(percent).toBeLessThan(1);
  await expect(page.getByTestId("intercept-note")).toContainText("consistent with zero");
});

test("changing the length or the harmonic starts a new set of readings", async ({ page }) => {
  await open(page);
  await takeReadings(page, [10, 20, 30]);
  await openPanel(page, "Data");
  await expect(page.getByTestId("trials").locator("tbody tr")).toHaveCount(3);
  await openPanel(page, "Instrument");
  await page.getByRole("spinbutton", { name: "Harmonic n" }).fill("2");
  await openPanel(page, "Data");
  await expect(page.getByText("No readings yet.")).toBeVisible();
  await expect.poll(() => new URL(page.url()).searchParams.get("n")).toBe("2");
  // The link carries the setup and no true value.
  expect(page.url()).not.toContain(TRUE_MU.toFixed(4));
});

test("the CSV has the readings and no true value, and a link repeats them", async ({ page }) => {
  await open(page);
  await takeReadings(page, [10, 20, 30]);
  await openPanel(page, "Data");
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download CSV" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe("physicslab-waves-4242.csv");
  const csv = await readFile(await download.path(), "utf8");
  expect(csv).toContain("# Random seed: 4242\n");
  expect(csv).toContain("frequency (Hz),frequency squared (Hz^2)\n");
  for (const secret of SECRETS) expect(csv).not.toContain(secret);
  const rows = csv.split("\n").filter((line) => /^\d/.test(line));
  expect(rows).toHaveLength(3);

  await open(page);
  await takeReadings(page, [10]);
  await openPanel(page, "Data");
  await expect(page.getByTestId("trials").locator("tbody tr")).toContainText(
    rows[0]?.split(",")[4] ?? "no row",
  );
});

test("accessibility: every panel, before and after the reveal", async ({ page }) => {
  await open(page);
  await openPanel(page, "Instrument");
  await axe(page, "instrument, empty");
  await takeReadings(page);
  await axe(page, "instrument");
  await openPanel(page, "Data");
  await axe(page, "data");
  await fit(page);
  await axe(page, "graph, fitted");
  await page.getByRole("button", { name: "View graph as table" }).click();
  await axe(page, "graph, as a table");
  await page.getByRole("button", { name: "Reveal the true value" }).click();
  await axe(page, "revealed");
});
