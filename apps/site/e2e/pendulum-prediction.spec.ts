// The pendulum's prediction gates: nothing may reveal the result before the commit.
import { pendulumExactPeriodS } from "@physicslab/physics-engine";
import type { Page } from "@playwright/test";
import { PROMPTS, type Prompt } from "../src/experiments/pendulum/prediction/prompts";
import { expect, openTab, test, timelineValue } from "./helpers";

const panel = (page: Page) => page.getByTestId("prediction");

/** Periods and percentages that the runs of a prompt would show or imply. */
function resultNumbers(prompt: Prompt): string[] {
  const { lengthM, gravityMps2, amplitudeDeg } = prompt.setup;
  const exact = pendulumExactPeriodS(lengthM, gravityMps2, (amplitudeDeg * Math.PI) / 180);
  const evidence = prompt.evidence().flatMap((item) => Object.values(item.values));
  return [...new Set([exact.toFixed(3), exact.toFixed(2), (2 * exact).toFixed(2), ...evidence])]
    .filter((value) => value.includes("."));
}

/** Which of the numbers appear anywhere in the lab's DOM, including attributes. */
async function leaked(page: Page, numbers: string[]): Promise<string[]> {
  const dom = await page.locator("main").innerHTML();
  return numbers.filter((n) => new RegExp(`(?<![\\d.])${n.replace(".", "\\.")}(?!\\d)`).test(dom));
}

async function expectLocked(page: Page, prompt: Prompt) {
  await expect(panel(page)).toBeVisible();
  for (const id of ["results", "state", "energy-drift", "debug", "spin"]) {
    await expect(page.getByTestId(id)).toHaveCount(0);
  }
  await expect(page.getByTestId("announcer")).toHaveText("");
  await expect(page.getByTestId("timeline")).toBeDisabled();
  await expect(page.getByTestId("timeline")).toHaveAttribute("max", "1");
  await expect(page.getByRole("button", { name: "Play" })).toBeDisabled();
  await expect(page.locator("[data-graph]")).toHaveCount(0);
  await expect(page.getByRole("spinbutton", { name: "Length (m)" })).toHaveCount(0);
  expect(await leaked(page, resultNumbers(prompt))).toEqual([]);
}

async function answer(page: Page, prompt: Prompt) {
  if (prompt.type === "number") {
    await page.getByRole("spinbutton", { name: "Your answer in percent" }).fill("7");
  } else {
    await panel(page).locator(`input[value="${prompt.options[0]?.id}"]`).check();
  }
  await page.getByRole("button", { name: "Lock in my answer" }).click();
}

/** Scrubs to the end of the run. */
async function watch(page: Page) {
  const timeline = page.getByTestId("timeline");
  await expect(timeline).toBeEnabled();
  await timeline.fill((await timeline.getAttribute("max")) ?? "0");
  await expect(page.getByTestId("outcome")).toBeVisible();
}

test("a bare visit asks four questions in turn, each locked until committed", async ({ page }) => {
  await page.goto("/lab/pendulum/");
  for (const [index, prompt] of PROMPTS.entries()) {
    await expectLocked(page, prompt);
    for (const tab of ["Graph", "Data"] as const) {
      await openTab(page, tab);
      await expectLocked(page, prompt);
    }
    await answer(page, prompt);
    await expect(page.getByTestId("your-prediction")).toBeVisible();
    await expect(page.getByTestId("outcome")).toHaveCount(0);
    // The result stays hidden until the run is played.
    await expect(page.getByTestId("results")).toHaveCount(0);
    await page.getByRole("button", { name: "Play" }).click();
    await expect(page.getByTestId("results")).toBeVisible();
    await watch(page);
    await expect(page.getByTestId("outcome")).toContainText(/You were right|Not this time/);
    if (index === 0) await expect(page.getByTestId("outcome")).toContainText("It doubles");
    if (index === 3) await expect(page.getByTestId("outcome")).toContainText("Result: 7.3%");
    await page.getByRole("button", { name: "Next question" }).click();
  }
  // Round again to the first, still locked.
  await expectLocked(page, PROMPTS[0]);
  // The questions never wrote the address.
  expect(new URL(page.url()).search).toBe("");
});

test("Play runs a committed question to its explanation", async ({ page }) => {
  await page.goto("/lab/pendulum/");
  await answer(page, PROMPTS[0]);
  await page.getByRole("button", { name: "Play" }).click();
  await expect.poll(() => timelineValue(page)).toBeGreaterThan(0.3);
  await expect(page.getByTestId("outcome")).toBeVisible({ timeout: 15_000 });
});

test("closing an unanswered question restores the setup; a link starts none", async ({ page }) => {
  await page.goto("/lab/pendulum/");
  await expect(panel(page)).toBeVisible();
  await page.getByRole("button", { name: "Close the question" }).click();
  await expect(page.getByTestId("results")).toContainText("2.041 s");
  await openTab(page, "Controls");
  await expect(page.getByRole("spinbutton", { name: "Length (m)" })).toHaveValue("1");
  await page.getByRole("button", { name: "Start a prediction" }).click();
  await expectLocked(page, PROMPTS[0]);

  await page.goto("/lab/pendulum/?mode=guided");
  await expect(page.getByTestId("results")).toBeVisible();
  await expect(panel(page)).toHaveCount(0);
});

test("leaving Guided mode ends a question", async ({ page }) => {
  await page.goto("/lab/pendulum/");
  await expect(panel(page)).toBeVisible();
  // On a phone the mode switch is behind the Controls tab, which is open at first.
  await page.getByRole("radio", { name: "Free" }).check();
  await expect(panel(page)).toHaveCount(0);
  await openTab(page, "Controls");
  await expect(page.getByRole("spinbutton", { name: "Length (m)" })).toHaveValue("1");
});

test("with reduced motion a committed answer goes straight to the explanation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/lab/pendulum/");
  await answer(page, PROMPTS[0]);
  await expect(page.getByTestId("outcome")).toBeVisible();
});
