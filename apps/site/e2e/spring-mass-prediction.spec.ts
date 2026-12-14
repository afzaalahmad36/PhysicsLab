// Spring-mass predictions: nothing may show the result until an answer is locked in and the run has
// been played.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, openTab, test } from "./helpers";

async function start(page: Page) {
  await page.goto("/lab/spring-mass/?mode=guided");
  await openTab(page, "Controls");
  await page.getByRole("button", { name: "Start a prediction" }).click();
  await expect(page.getByTestId("prediction")).toBeVisible();
}

async function nothingShown(page: Page, secret: string) {
  for (const id of ["results", "state"]) await expect(page.getByTestId(id)).toHaveCount(0);
  await expect(page.locator("[data-graph]")).toHaveCount(0);
  const dom = await page.locator("main").innerHTML();
  expect(dom).not.toContain(secret);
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

test("the results stay hidden until an answer is locked in and played", async ({ page }) => {
  await start(page);
  // The first question runs a 2 kg mass: its period is 1.987 s.
  await nothingShown(page, "1.987");
  await expect(page.getByRole("button", { name: "Play" })).toBeDisabled();
  await expect(page.getByRole("spinbutton")).toHaveCount(0);
  await axe(page, "asked");

  await answer(page, "double");
  await nothingShown(page, "1.987");
  await page.getByRole("button", { name: "Play" }).click();
  await expect(page.getByTestId("outcome")).toContainText("You were right.", { timeout: 15_000 });
  await expect(page.getByTestId("outcome")).toContainText("1.987 s");
  await expect(page.getByTestId("results")).toContainText("Period 1.987 s");
  await axe(page, "explained");
});

test("all four questions, answered from the engine", async ({ page }) => {
  // Reduced motion goes straight to the end of the run.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await start(page);
  const outcome = page.getByTestId("outcome");
  const next = page.getByRole("button", { name: "Next question" });

  await answer(page, "half");
  await expect(outcome).toContainText("Not this time.");
  await expect(outcome).toContainText("It doubles");
  await next.click();

  await answer(page, "same");
  await expect(outcome).toContainText("You were right.");
  await expect(outcome).toContainText("Timed in the simulation");
  await next.click();

  await answer(page, "shorter");
  await expect(outcome).toContainText("You were right.");
  await next.click();

  await answer(page, "slightly");
  await expect(outcome).toContainText("1.3% longer");
  // The damping of this question is applied, and said.
  await expect(page.getByTestId("results")).toContainText("Underdamped");
  await openTab(page, "Controls");
  await expect(page.getByTestId("fixed-values")).toContainText("damping 1 kg/s");
});

test("closing an unanswered question hands back the setup it replaced", async ({ page }) => {
  await page.goto("/lab/spring-mass/?mode=guided&massKg=1.5");
  await openTab(page, "Controls");
  await page.getByRole("button", { name: "Start a prediction" }).click();
  await page.getByRole("button", { name: "Close the question" }).click();
  await openTab(page, "Controls");
  await expect(page.getByRole("spinbutton", { name: "Mass (kg)" })).toHaveValue("1.5");
  expect(new URL(page.url()).searchParams.get("massKg")).toBe("1.5");
});
