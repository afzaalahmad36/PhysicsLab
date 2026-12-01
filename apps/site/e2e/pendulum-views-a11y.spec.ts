// axe, width and control size for every Measure and prediction view.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, isPhone, openTab, test } from "./helpers";

async function check(page: Page, state: string): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
    state,
  ).toEqual([]);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    state,
  ).toBeLessThanOrEqual(0);
  // Buttons and fields; radios and checkboxes sit inside 44 px labels.
  const heights = await page
    .locator(
      "main button, main select, main input[type=number], main input[type=range], main label:has(input[type=radio]), main label:has(input[type=checkbox])",
    )
    .evaluateAll((elements) =>
      elements.map((e) => e.getBoundingClientRect().height).filter((height) => height > 0),
    );
  expect(Math.min(...heights), `${state}: smallest control`).toBeGreaterThanOrEqual(44);
}

async function openPanel(page: Page, name: "Instrument" | "Data" | "Graph") {
  const tab = page.getByRole("tab", { name });
  if (await tab.count()) await tab.click();
}

async function takeReadings(page: Page) {
  await openPanel(page, "Instrument");
  for (const value of ["0.3", "1", "2", "3"]) {
    await page.getByRole("spinbutton", { name: "Length L (m)" }).fill(value);
    await page.getByRole("button", { name: /^Time \d+/ }).click();
  }
}

async function fit(page: Page) {
  await openPanel(page, "Graph");
  await page.getByRole("button", { name: "Fit a line" }).click();
}

test("every Measure view: empty, filled, fitted, two sets, revealed", async ({ page }) => {
  await page.goto("/lab/pendulum/?mode=measure&seed=11");
  await expect(page.getByTestId("measure")).toBeVisible();
  for (const panel of ["Instrument", "Data", "Graph"] as const) {
    await openPanel(page, panel);
    await check(page, `${panel}, empty`);
  }
  await takeReadings(page);
  await check(page, "Instrument, with the amplitude fixed");
  await openPanel(page, "Data");
  await check(page, "Data, filled");
  await fit(page);
  await expect(page.locator("[data-testid=measure] canvas")).toBeVisible();
  await check(page, "Graph, one fit");
  await page.getByRole("button", { name: "Repeat at another amplitude" }).click();
  await takeReadings(page);
  await openPanel(page, "Data");
  await check(page, "Data, second set");
  await fit(page);
  await page.getByRole("button", { name: "Reveal true values" }).click();
  await check(page, "Graph, two sets revealed");
  await page.getByRole("button", { name: "View graph as table" }).click();
  await check(page, "Graph as table");
});

test("every prediction view: choice, number, watching, explained", async ({ page }) => {
  await page.goto("/lab/pendulum/");
  const lockIn = page.getByRole("button", { name: "Lock in my answer" });
  const finish = async () => {
    const timeline = page.getByTestId("timeline");
    await expect(timeline).toBeEnabled();
    await timeline.fill((await timeline.getAttribute("max")) ?? "0");
    await expect(page.getByTestId("outcome")).toBeVisible();
  };

  await expect(lockIn).toBeVisible();
  await check(page, "choice question");
  await page.locator('input[value="double"]').check();
  await lockIn.click();
  await expect(page.getByTestId("your-prediction")).toBeVisible();
  await check(page, "watching");
  await finish();
  await check(page, "explained");

  // On to the numeric question, the fourth.
  for (const value of ["same", "slightly"]) {
    await page.getByRole("button", { name: "Next question" }).click();
    await page.locator(`input[value="${value}"]`).check();
    await lockIn.click();
    await finish();
  }
  await page.getByRole("button", { name: "Next question" }).click();
  await expect(page.getByRole("spinbutton", { name: "Your answer in percent" })).toBeVisible();
  await check(page, "number question");
  await openTab(page, "Graph");
  await expect(page.getByTestId("locked").first()).toBeVisible();
  await check(page, "locked graph");
});

test("the Measure tabs work from the keyboard", async ({ page }) => {
  test.skip(!isPhone(page), "tabs exist only on a narrow screen");
  await page.goto("/lab/pendulum/?mode=measure&seed=11");
  // The Measure code arrives after the page, so wait for it before looking for its tabs.
  await expect(page.getByTestId("measure")).toBeVisible();
  const tab = page.getByRole("tab", { name: "Instrument" });
  await tab.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Data" })).toBeFocused();
  await page.keyboard.press("End");
  await expect(page.getByRole("tab", { name: "Graph" })).toBeFocused();
});
