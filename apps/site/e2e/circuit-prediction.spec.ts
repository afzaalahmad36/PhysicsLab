// Circuit predictions: nothing may show a current, voltage, power or total resistance until an answer is locked in.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, openTab, test } from "./helpers";

async function start(page: Page, search = "") {
  await page.goto(`/lab/circuit/${search}`);
  await openTab(page, "Controls");
  await page.getByRole("button", { name: "Start a prediction" }).click();
  await expect(page.getByTestId("prediction")).toBeVisible();
}

/** The page of an unanswered question: no results, graph, controls or data, and no number a student could read the answer from. */
async function nothingShown(page: Page) {
  for (const id of ["results"]) await expect(page.getByTestId(id)).toHaveCount(0);
  await expect(page.locator("main canvas")).toHaveCount(0);
  await expect(page.getByRole("spinbutton")).toHaveCount(0);
  await expect(page.getByRole("slider")).toHaveCount(0);
  const text = await page.locator("main").innerText();
  // A quantity with a unit of current or power. Resistances (Ω) and the source voltage (V) are inputs.
  expect(text.match(/\d\s*(mA|A|W|mW)\b/g)).toBeNull();
  const dom = await page.locator("main").innerHTML();
  for (const unit of ["0.120", "0.600", "0.288", "0.432", "12.0 Ω", "50.0 Ω"]) expect(dom, unit).not.toContain(unit);
  await expect(page.locator("main svg[role=img]")).not.toHaveAttribute("aria-label", /current/i);
}

async function answer(page: Page, value: string) {
  await page.locator(`input[value="${value}"]`).check();
  await page.getByRole("button", { name: "Lock in my answer" }).click();
}

async function axe(page: Page, state: string) {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id }) => id), `${state}, ${colorScheme}`).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: "light" });
}

test("a bare visit starts no question", async ({ page }) => {
  await page.goto("/lab/circuit/");
  await expect(page.getByTestId("prediction")).toHaveCount(0);
  await expect(page.getByTestId("results")).toBeVisible();
});

test("nothing is shown until an answer is locked in, and then everything is", async ({ page }) => {
  await start(page);
  await nothingShown(page);
  // On a phone the graph is in a tab of its own.
  const graphTab = page.getByRole("tab", { name: "Graph" });
  if (await graphTab.count()) await graphTab.click();
  await expect(page.getByTestId("locked")).toBeVisible();
  await axe(page, "asked");

  await answer(page, "double");
  await expect(page.getByTestId("outcome")).toContainText("You were right.");
  await expect(page.getByTestId("outcome")).toContainText("At 6 V the current is 0.300 A. At 12 V it is 0.600 A.");
  await expect(page.getByTestId("results")).toContainText("I = V/R = 0.600 A");
  await axe(page, "explained");
});

test("each question hides its own answer", async ({ page }) => {
  await start(page);
  for (const [value, text] of [
    ["double", "You were right."],
    ["smaller", "You were right."],
    ["less", "You were right."],
    ["second", "You were right."],
  ] as const) {
    await nothingShown(page);
    await answer(page, value);
    await expect(page.getByTestId("outcome")).toContainText(text);
    if (value !== "second") await page.getByRole("button", { name: "Next question" }).click();
  }
  await expect(page.getByTestId("outcome")).toContainText("0.288 W");
  await expect(page.getByTestId("outcome")).toContainText("0.432 W");
});

test("a wrong answer is said so, with the number that shows it", async ({ page }) => {
  await start(page);
  await answer(page, "four");
  await expect(page.getByTestId("outcome")).toContainText("Not this time.");
  await expect(page.getByTestId("your-prediction")).toContainText("It becomes four times as big");
  await expect(page.getByTestId("outcome")).toContainText("Result: It doubles");
});

test("closing an unanswered question hands back the values it replaced, and writes no link", async ({ page }) => {
  await start(page, "?mode=parallel&sourceVoltageV=9");
  expect(new URL(page.url()).searchParams.get("sourceVoltageV")).toBe("9");
  await page.getByRole("button", { name: "Close the question" }).click();
  await expect(page.getByTestId("prediction")).toHaveCount(0);
  await openTab(page, "Controls");
  await expect(page.getByRole("radio", { name: "In parallel" })).toBeChecked();
  await expect(page.getByRole("spinbutton", { name: "Source voltage (V)" })).toHaveValue("9");
  expect(new URL(page.url()).searchParams.get("mode")).toBe("parallel");
});

test("changing the layout ends a question", async ({ page }) => {
  await start(page);
  await openTab(page, "Controls");
  await page.getByRole("radio", { name: "In parallel" }).check();
  await expect(page.getByTestId("prediction")).toHaveCount(0);
  await expect(page.getByTestId("results")).toBeVisible();
});
