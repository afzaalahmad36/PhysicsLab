// Waves predictions: nothing may show the result until an answer is locked in and the run has been played.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, openTab, test } from "./helpers";

async function start(page: Page, search = "") {
  await page.goto(`/lab/waves/${search}`);
  await openTab(page, "Controls");
  await page.getByRole("button", { name: "Start a prediction" }).click();
  await expect(page.getByTestId("prediction")).toBeVisible();
}

async function nothingShown(page: Page, secrets: string[]) {
  for (const id of ["results", "state", "steep"]) await expect(page.getByTestId(id)).toHaveCount(0);
  await expect(page.locator("[data-graph]")).toHaveCount(0);
  const dom = await page.locator("main").innerHTML();
  for (const secret of secrets) expect(dom, secret).not.toContain(secret);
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

test("a bare visit starts no question, and the button does", async ({ page }) => {
  await page.goto("/lab/waves/");
  await expect(page.getByTestId("prediction")).toHaveCount(0);
  await expect(page.getByTestId("results")).toBeVisible();
});

test("the results stay hidden until an answer is locked in and played", async ({ page }) => {
  await start(page);
  // The first question runs 20 N on a 0.4 kg/m string: the speed is 7.07 m/s.
  await nothingShown(page, ["7.07", "7.071"]);
  await expect(page.getByRole("button", { name: "Play" })).toBeDisabled();
  await expect(page.getByRole("spinbutton")).toHaveCount(0);
  await axe(page, "asked");

  await answer(page, "root");
  // The answer cannot change now, and the wave is there to be watched (its drawing has a wavelength);
  // the speed itself is still not given until the run has been played.
  await nothingShown(page, ["7.071", "7.07 m/s"]);
  await page.getByRole("button", { name: "Play" }).click();
  await expect(page.getByTestId("outcome")).toContainText("You were right.", { timeout: 20_000 });
  await expect(page.getByTestId("outcome")).toContainText("7.07 m/s");
  await expect(page.getByTestId("results")).toContainText("Wave speed 7.071 m/s");
  await axe(page, "explained");
});

test("all four questions, answered from the engine", async ({ page }) => {
  // Reduced motion goes straight to the end of the run.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await start(page);
  const outcome = page.getByTestId("outcome");
  const next = page.getByRole("button", { name: "Next question" });

  await answer(page, "double");
  await expect(outcome).toContainText("Not this time.");
  await expect(outcome).toContainText("It rises by a factor of about 1.4");
  await next.click();

  await answer(page, "half");
  await expect(outcome).toContainText("You were right.");
  await next.click();

  await answer(page, "same");
  await expect(outcome).toContainText("You were right.");
  await expect(outcome).toContainText("wavelength 2.50 m");
  await next.click();

  // The fourth question is about a string fixed at both ends, and says so.
  await answer(page, "half");
  await expect(outcome).toContainText("You were right.");
  await expect(page.getByTestId("results")).toContainText("Harmonic 1: frequency 0.500 Hz");
});

test("closing an unanswered question hands back the mode and values it replaced", async ({ page }) => {
  await page.goto("/lab/waves/?mode=standing&tensionN=12");
  await openTab(page, "Controls");
  await page.getByRole("button", { name: "Start a prediction" }).click();
  await page.getByRole("button", { name: "Close the question" }).click();
  await openTab(page, "Controls");
  await expect(page.getByRole("radio", { name: "Standing wave" })).toBeChecked();
  await expect(page.getByRole("spinbutton", { name: "Tension (N)" })).toHaveValue("12");
  expect(new URL(page.url()).searchParams.get("tensionN")).toBe("12");
});

test("changing the mode ends a question", async ({ page }) => {
  await start(page);
  await openTab(page, "Controls");
  await page.getByRole("radio", { name: "Standing wave" }).check();
  await expect(page.getByTestId("prediction")).toHaveCount(0);
});
