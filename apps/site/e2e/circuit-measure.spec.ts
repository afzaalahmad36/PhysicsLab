// Circuit Measure mode: the hidden-truth lock, the reveal, the CSV and axe, on both viewports.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { hiddenTruth, type MeasureSetup } from "../src/lib/measurement/circuit-readings";
import { serializeMeasureUrl } from "../src/lib/measurement/circuit-url";
import { expect, openTab, test } from "./helpers";

const SETUP: MeasureSetup = { seed: 4242, noise: true };
const VOLTAGES = [2, 4, 6, 8, 10, 12];
const TRUE_OHM = hiddenTruth(SETUP).resistanceOhm;

/** A seed whose hidden resistance is this one, so that a hand example is exact. */
function seedFor(resistanceOhm: number): number {
  let seed = 1;
  while (hiddenTruth({ seed }).resistanceOhm !== resistanceOhm) seed++;
  return seed;
}

/** The true resistance as the page could write it. */
const SECRETS = [`${TRUE_OHM} Ω`, `R = ${TRUE_OHM}`];

/** Which of them appear anywhere in the lab's DOM, including attributes. */
async function leaked(page: Page): Promise<string[]> {
  const dom = await page.locator("main").innerHTML();
  return SECRETS.filter((secret) => dom.includes(secret));
}

async function openPanel(page: Page, name: "Meters" | "Data" | "Graph") {
  const tab = page.getByRole("tab", { name });
  if (await tab.count()) await tab.click();
}

async function open(page: Page, setup = SETUP) {
  await page.goto(`/lab/circuit/${serializeMeasureUrl(setup)}`);
  await expect(page.getByTestId("measure")).toBeVisible();
}

async function takeReadings(page: Page, voltages = VOLTAGES) {
  await openPanel(page, "Meters");
  const input = page.getByRole("spinbutton", { name: "Source voltage (V)" });
  for (const voltage of voltages) {
    await input.fill(String(voltage));
    await page.getByRole("button", { name: "Read the meters" }).click();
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
  // Come from a lab mode that shows the diagram and results, so that nothing of it may linger.
  await page.goto("/lab/circuit/?mode=single");
  await expect(page.getByTestId("results")).toBeVisible();
  await openTab(page, "Controls");
  await page.getByRole("radio", { name: "Measure" }).check();
  await expect(page.getByTestId("measure")).toBeVisible();
  await expect(page.getByTestId("results")).toHaveCount(0);
  await expect(page.locator("main svg[role=img]")).toHaveCount(0);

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
  await expect(page.getByTestId("fit")).toContainText(/R = [\d.]+ ± [\d.]+ Ω/);
  await page.getByRole("button", { name: "View graph as table" }).click();
  await expect(page.getByTestId("truth")).toHaveCount(0);
  expect(await leaked(page)).toEqual([]);

  await reveal.click();
  const truth = page.getByTestId("truth");
  await expect(truth).toContainText(`R = ${TRUE_OHM} Ω`);
  await expect(truth).toContainText(/Your R = [\d.]+ ± [\d.]+ Ω is [\d.]+% (above|below)/);
  await expect(page.getByTestId("intercept-note")).toContainText(/Your intercept is -?[\d.]+ ± [\d.]+ mA/);
});

test("without reading error a resistor of 200 Ω is found exactly", async ({ page }) => {
  await open(page, { seed: seedFor(200), noise: false });
  await takeReadings(page);
  await fit(page);
  await expect(page.getByTestId("fit")).toContainText("R = 200");
  await page.getByRole("button", { name: "Reveal the true value" }).click();
  await expect(page.getByTestId("truth")).toContainText("R = 200 Ω");
  const text = (await page.getByTestId("truth").textContent()) ?? "";
  expect(Number(/is ([\d.]+)% (above|below)/.exec(text)?.[1])).toBeLessThan(0.5);
  await expect(page.getByTestId("intercept-note")).toContainText("consistent with zero");
});

test("a voltage outside the range cannot be read, and a new set clears the readings", async ({ page }) => {
  await open(page);
  await takeReadings(page, [6, 6]);
  await openPanel(page, "Meters");
  await expect(page.getByTestId("last-reading")).toContainText("Reading 2: voltmeter");
  await page.getByRole("spinbutton", { name: "Source voltage (V)" }).fill("20");
  await expect(page.getByRole("button", { name: "Read the meters" })).toBeDisabled();
  await openPanel(page, "Data");
  await expect(page.getByTestId("trials").locator("tbody tr")).toHaveCount(2);
  await openPanel(page, "Meters");
  await page.getByRole("button", { name: "New reading set" }).click();
  await openPanel(page, "Data");
  await expect(page.getByText("No readings yet.")).toBeVisible();
  await expect.poll(() => new URL(page.url()).searchParams.get("seed")).not.toBe("4242");
});

test("leaving Measure mode brings back the lab with its layout", async ({ page }) => {
  await page.goto("/lab/circuit/?mode=parallel");
  await openTab(page, "Controls");
  await page.getByRole("radio", { name: "Measure" }).check();
  await expect(page.getByTestId("measure")).toBeVisible();
  await page.getByRole("radio", { name: "In parallel" }).check();
  await expect(page.getByTestId("results")).toContainText("In parallel both resistors have the whole");
  await expect.poll(() => new URL(page.url()).searchParams.get("mode")).toBe("parallel");
});

test("the CSV has the readings and no true value, and a link repeats them", async ({ page }) => {
  await open(page);
  await takeReadings(page, [2, 6, 12]);
  await openPanel(page, "Data");
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download CSV" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe("physicslab-circuit-4242.csv");
  const csv = await readFile(await download.path(), "utf8");
  expect(csv).toContain("# Random seed: 4242\n");
  expect(csv).toContain("trial,set V (V),voltmeter V (V),ammeter I (mA)\n");
  for (const secret of SECRETS) expect(csv).not.toContain(secret);
  const rows = csv.split("\n").filter((line) => /^\d/.test(line));
  expect(rows).toHaveLength(3);

  await open(page);
  await takeReadings(page, [2]);
  await openPanel(page, "Data");
  const first = rows[0]?.split(",") ?? [];
  const cells = page.getByTestId("trials").locator("tbody tr").first().locator("td");
  await expect(cells.nth(2)).toHaveText(first[2] ?? "no row");
  await expect(cells.nth(3)).toHaveText(first[3] ?? "no row");
});

test("accessibility: every panel, before and after the reveal", async ({ page }) => {
  await open(page);
  await openPanel(page, "Meters");
  await axe(page, "meters, empty");
  await takeReadings(page);
  await axe(page, "meters");
  await openPanel(page, "Data");
  await axe(page, "data");
  await fit(page);
  await axe(page, "graph, fitted");
  await page.getByRole("button", { name: "View graph as table" }).click();
  await axe(page, "graph, as a table");
  await page.getByRole("button", { name: "Reveal the true value" }).click();
  await axe(page, "revealed");
});
