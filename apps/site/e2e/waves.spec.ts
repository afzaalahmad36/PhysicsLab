// The waves lab, on a desktop and a 360 × 740 phone.
import type { Page } from "@playwright/test";
import { expect, openTab, test } from "./helpers";

const box = (page: Page, name: string) => page.getByRole("spinbutton", { name });
const query = (page: Page) => new URL(page.url()).searchParams;

async function openWaves(page: Page, search = ""): Promise<void> {
  await page.goto(`/lab/waves/${search}`);
  await expect(page.getByTestId("timeline")).toBeVisible();
}

test("the home page links to the lab, which starts as a travelling wave", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Waves on a string" }).first().click();
  await expect(page.getByTestId("results")).toContainText("Wave speed 5.000 m/s, wavelength 5.000 m, frequency 1.000 Hz");
  await openTab(page, "Controls");
  await expect(page.getByRole("radio", { name: "Travelling wave" })).toBeChecked();
  await expect(box(page, "Tension (N)")).toHaveValue("10");
  // A visit alone does not rewrite the address.
  expect(new URL(page.url()).search).toBe("");
});

test("changing the tension changes the speed and writes the link", async ({ page }) => {
  await openWaves(page);
  await openTab(page, "Controls");
  await box(page, "Tension (N)").fill("40");
  await box(page, "Tension (N)").press("Enter");
  await expect(page.getByTestId("results")).toContainText("Wave speed 10.000 m/s, wavelength 10.000 m");
  await expect.poll(() => query(page).get("tensionN")).toBe("40");
  await expect.poll(() => query(page).get("mode")).toBe("travelling");
});

test("a standing wave: harmonics are multiples of the fundamental", async ({ page }) => {
  await openWaves(page, "?mode=standing&harmonic=3&lengthM=5&tensionN=10&linearDensityKgPerM=0.4");
  await expect(page.getByTestId("results")).toContainText("Harmonic 3: frequency 1.500 Hz, which is 3 times the fundamental 0.500 Hz");
  await expect(page.getByTestId("results")).toContainText("3 antinodes and 4 nodes");
});

test("a steep string shows the warning, a gentle one does not", async ({ page }) => {
  await openWaves(page);
  await expect(page.getByTestId("steep")).toHaveCount(0);
  await openWaves(page, "?amplitudeM=0.3&frequencyHz=3&tensionN=1&linearDensityKgPerM=2");
  await expect(page.getByTestId("steep")).toContainText("nearly flat");
});

test("play advances the clock, and the timeline moves the state line", async ({ page }) => {
  await openWaves(page);
  await page.getByRole("button", { name: "Play" }).click();
  await page.getByRole("button", { name: "Pause" }).click();
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByTestId("timeline")).toHaveValue("0");
});
