// Phase 4B, Stage C: the embed pages, assignment links (locked values, a chosen question or challenge)
// and the teacher's link builder. Response headers are not served by the test server; the rules are
// checked in test/site-files.test.ts and have to be verified on the host (docs/DEPLOY.md).
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { gzipSync } from "node:zlib";
import { PROMPTS as PENDULUM_PROMPTS } from "../src/experiments/pendulum/prediction/prompts";
import { PROMPTS as PROJECTILE_PROMPTS } from "../src/experiments/projectile/prediction/prompts";
import { predictionT as pendulumPredictionT } from "../src/lib/i18n/pendulum-prediction";
import { predictionT as projectilePredictionT } from "../src/lib/i18n/prediction";
import { expect, isPhone, test } from "./helpers";

async function checkLayout(page: Page, state: string) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.map(({ id, nodes }) => ({ id, targets: nodes.map((n) => n.target) })),
    state,
  ).toEqual([]);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    `${state}: horizontal overflow`,
  ).toBeLessThanOrEqual(0);
  const heights = await page
    .locator(
      "main button, main select, main input[type=number], main input[type=range], main input[type=text], main label:has(input[type=radio]), main label:has(input[type=checkbox])",
    )
    .evaluateAll((elements) =>
      elements.map((e) => e.getBoundingClientRect().height).filter((height) => height > 0),
    );
  expect(Math.min(...heights), `${state}: smallest control`).toBeGreaterThanOrEqual(44);
}

const timeline = (page: Page) => page.getByTestId("timeline");

test.describe("embed pages", () => {
  for (const lab of ["projectile", "pendulum"] as const) {
    test(`${lab}: the lab without the site around it`, async ({ page }) => {
      await page.goto(`/embed/${lab}/?mode=guided`);
      await expect(timeline(page)).toBeVisible();
      // No site chrome: no theory link, no language picker; one heading, and a way to the full lab.
      await expect(page.getByRole("link", { name: "Read the theory" })).toHaveCount(0);
      await expect(page.getByTestId("language-picker")).toHaveCount(0);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.getByRole("link", { name: "Open in PhysicsLab" })).toBeVisible();
      await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
      await checkLayout(page, `${lab} embed`);
    });

    test(`${lab}: Open in PhysicsLab carries the setup the student has`, async ({ page }) => {
      await page.goto(`/embed/${lab}/?mode=free&view=projector`);
      await expect(page.getByTestId("projector")).toBeVisible();
      await page.keyboard.press("ArrowRight");
      await expect.poll(() => page.url()).toContain("mode=free");
      const popup = page.waitForEvent("popup");
      await page.getByRole("link", { name: "Open in PhysicsLab" }).click();
      const full = await popup;
      expect(new URL(full.url()).pathname).toBe(`/lab/${lab}/`);
      expect(new URL(full.url()).searchParams.get("mode")).toBe("free");
      await full.close();
    });

    test(`${lab}: a bare embed starts the prediction question, which stays locked`, async ({
      page,
    }) => {
      await page.goto(`/embed/${lab}/`);
      await expect(page.getByRole("button", { name: "Lock in my answer" })).toBeVisible();
      await expect(page.getByTestId("results")).toHaveCount(0);
      await expect(timeline(page)).toBeDisabled();
    });

    test(`${lab}: Measure mode keeps its hidden truth in the embed`, async ({ page }) => {
      await page.goto(`/embed/${lab}/?mode=measure&seed=11`);
      await expect(page.getByTestId("measure")).toBeVisible();
      await expect(page.getByTestId("results")).toHaveCount(0);
      await expect(timeline(page)).toHaveCount(0);
    });
  }

  test("a lab works inside an iframe of a narrow page, with no horizontal scroll", async ({
    page,
  }) => {
    // A host page of its own, served by a route: not a lab page whose hydration a document swap would race.
    await page.route("**/__host__", (route) =>
      route.fulfill({
        contentType: "text/html",
        body: '<body style="margin:0"><iframe id="f" title="lab" style="border:0;width:360px;height:720px" src="/embed/pendulum/?mode=free&lengthM=2"></iframe></body>',
      }),
    );
    await page.goto("/__host__");
    const frame = page.frameLocator("#f");
    await expect(frame.getByTestId("timeline")).toBeVisible();
    await frame.getByRole("button", { name: "Play" }).click();
    await expect
      .poll(async () => Number(await frame.getByTestId("timeline").inputValue()))
      .toBeGreaterThan(0.2);
    const overflow = await page
      .frames()
      .find((f) => f.url().includes("/embed/"))
      ?.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow ?? 0).toBeLessThanOrEqual(0);
  });

  test("the embed pages stay inside the lab budget", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "the same files are served to every viewport");
    for (const lab of ["projectile", "pendulum"]) {
      const bodies: Promise<Buffer>[] = [];
      page.on("response", (response) => {
        if (!new URL(response.url()).pathname.endsWith(".js")) return;
        const body = response.body();
        body.catch(() => {});
        bodies.push(body);
      });
      await page.goto(`/embed/${lab}/?mode=guided`);
      await expect(timeline(page)).toBeVisible();
      await page.waitForLoadState("networkidle");
      const size = (await Promise.all(bodies)).reduce(
        (sum, body) => sum + gzipSync(body, { level: 9 }).length,
        0,
      );
      console.log(`Embed ${lab}: ${(size / 1000).toFixed(1)} KB of 190.0 KB (JavaScript)`);
      expect(size).toBeLessThan(190_000);
      page.removeAllListeners("response");
    }
  });
});

test.describe("assignment links", () => {
  test("locked values are read-only and labelled, and the rest still change", async ({ page }) => {
    await page.goto("/lab/pendulum/?mode=free&lengthM=2&lock=lengthM,bogus&foo=1");
    const length = page.getByRole("spinbutton", { name: "Length (m)" });
    const amplitude = page.getByRole("spinbutton", { name: "Amplitude (degrees)" });
    await expect(length).toHaveValue("2");
    await expect(length).toHaveAttribute("readonly", "");
    await expect(page.getByRole("slider", { name: "Length (m)" })).toBeDisabled();
    await expect(page.getByText("Set by your teacher")).toHaveCount(1);
    await expect(amplitude).not.toHaveAttribute("readonly", "");
    await expect(length).toHaveAccessibleDescription("Set by your teacher");

    await amplitude.fill("40");
    await amplitude.press("Enter");
    await expect(page).toHaveURL(/amplitudeDeg=40/);
    // The lock and the locked value survive an edit.
    await expect(page).toHaveURL(/lock=lengthM/);
    await expect(page).toHaveURL(/lengthM=2/);
    await expect(length).toHaveValue("2");
  });

  test("a locked value is clamped like any other, and unknown names or keys do nothing", async ({
    page,
  }) => {
    await page.goto("/lab/projectile/?mode=free&speedMps=5000&lock=speedMps");
    await expect(page.getByRole("spinbutton", { name: "Speed (m/s)" })).toHaveValue("100");
    await page.goto("/lab/projectile/?mode=free&lock=nothing,__proto__&junk=1");
    await expect(page.getByTestId("timeline")).toBeVisible();
    await expect(page.getByText("Set by your teacher")).toHaveCount(0);
  });

  test("the projector view skips a locked parameter and does not change it", async ({ page }) => {
    await page.goto("/lab/pendulum/?mode=free&view=projector&lengthM=2&lock=lengthM");
    const list = page.getByTestId("projector-params");
    await expect(list).toContainText("Length (m): 2");
    await expect(list).toContainText("Set by your teacher");
    // The first parameter that can change is the one chosen.
    await expect(list.locator("li").nth(1)).toHaveAttribute("aria-current", "true");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowLeft");
    await expect(list).toContainText("Length (m): 2");
  });

  test("a question is started from the link, in Guided mode only", async ({ page }) => {
    const pendulum = PENDULUM_PROMPTS[2];
    await page.goto("/lab/pendulum/?mode=guided&question=3");
    await expect(page.getByRole("button", { name: "Lock in my answer" })).toBeVisible();
    await expect(
      page.getByText(pendulumPredictionT(pendulum?.questionKey ?? "length.question"), { exact: false }).first(),
    ).toBeVisible();
    await expect(page.getByTestId("results")).toHaveCount(0);

    const projectile = PROJECTILE_PROMPTS[1];
    await page.goto("/lab/projectile/?mode=guided&question=2");
    await expect(
      page.getByText(projectilePredictionT(projectile?.questionKey ?? "speed.question"), { exact: false }).first(),
    ).toBeVisible();
    await expect(page.getByTestId("results")).toHaveCount(0);

    // Free mode has no questions, so the key does nothing; and a junk number is ignored.
    await page.goto("/lab/pendulum/?mode=free&question=3");
    await expect(page.getByTestId("results")).toBeVisible();
    await page.goto("/lab/pendulum/?mode=guided&lengthM=1&question=abc");
    await expect(page.getByTestId("results")).toBeVisible();
  });

  test("a challenge from the link can have a locked value", async ({ page }) => {
    await page.goto("/lab/projectile/?mode=guided&challenge=target-40&lock=speedMps&speedMps=30");
    await expect(page.getByRole("spinbutton", { name: "Speed (m/s)" })).toHaveAttribute(
      "readonly",
      "",
    );
    await expect(page.getByText("Set by your teacher")).toHaveCount(1);
  });

  test("axe, width and control size with locked values", async ({ page }) => {
    await page.goto("/lab/projectile/?mode=free&lock=speedMps,angleDeg");
    await expect(page.getByText("Set by your teacher")).toHaveCount(2);
    await checkLayout(page, "locked values");
  });
});

test.describe("the link builder", () => {
  test("is accessible and fits a phone", async ({ page }) => {
    await page.goto("/teacher/");
    await expect(page.getByRole("heading", { level: 1, name: "Assignment links" })).toBeVisible();
    await checkLayout(page, "teacher page");
  });

  test("builds a link and embed code, and the preview and the link show the same lab", async ({
    page,
    context,
  }) => {
    await page.goto("/teacher/");
    await page.getByRole("radio", { name: "Simple pendulum" }).check();
    await page.getByRole("radio", { name: "Free" }).check();
    await page.getByRole("spinbutton", { name: "Length (m)" }).fill("2");
    await page.getByRole("checkbox", { name: /Lock this value/ }).first().check();

    const link = await page.getByTestId("student-link").inputValue();
    const url = new URL(link);
    expect(url.pathname).toBe("/lab/pendulum/");
    expect(url.searchParams.get("mode")).toBe("free");
    expect(url.searchParams.get("lengthM")).toBe("2");
    expect(url.searchParams.get("lock")).toBe("lengthM");
    const code = await page.getByTestId("embed-code").inputValue();
    expect(code).toContain(`<iframe src="${url.origin}/embed/pendulum/`);
    expect(code).toContain('title="Simple pendulum: PhysicsLab"');

    // The preview is the embed page with this setup, loaded when asked for.
    await expect(page.getByTestId("preview")).toHaveCount(0);
    await page.getByRole("button", { name: "Show the preview" }).click();
    const frame = page.frameLocator("[data-testid=preview]");
    await expect(frame.getByRole("spinbutton", { name: "Length (m)" })).toHaveValue("2");
    await expect(frame.getByText("Set by your teacher")).toBeVisible();

    // The link itself opens that setup.
    const student = await context.newPage();
    await student.goto(link);
    await expect(student.getByRole("spinbutton", { name: "Length (m)" })).toHaveAttribute(
      "readonly",
      "",
    );
    await student.close();
  });

  test("clamps a typed value in the link, and offers one question or one challenge", async ({
    page,
  }) => {
    await page.goto("/teacher/");
    await page.getByRole("spinbutton", { name: "Speed (m/s)" }).fill("9999");
    expect(new URL(await page.getByTestId("student-link").inputValue()).searchParams.get("speedMps")).toBe("100");

    const question = page.getByLabel("Start with a prediction question");
    const challenge = page.getByLabel("Start with a challenge");
    await question.selectOption({ index: 2 });
    await expect(challenge).toBeDisabled();
    expect(new URL(await page.getByTestId("student-link").inputValue()).searchParams.get("question")).toBe("2");
    await question.selectOption({ index: 0 });
    await challenge.selectOption({ index: 1 });
    await expect(question).toBeDisabled();
    const params = new URL(await page.getByTestId("student-link").inputValue()).searchParams;
    expect(params.get("challenge")).toBeTruthy();
    expect(params.get("question")).toBeNull();

    await page.getByLabel("Open in the projector view").check();
    expect(new URL(await page.getByTestId("student-link").inputValue()).searchParams.get("view")).toBe("projector");
  });

  test("a long question and the preview do not widen the page", async ({ page }) => {
    await page.goto("/teacher/");
    await page.getByLabel("Start with a prediction question").selectOption({ index: 3 });
    await page.getByRole("button", { name: "Show the preview" }).click();
    await expect(page.getByTestId("preview")).toBeVisible();
    await checkLayout(page, "teacher page, question chosen, preview shown");
  });

  test("copies the link and the embed code", async ({ page, context }, testInfo) => {
    test.skip(isPhone(page) && testInfo.project.name !== "desktop", "clipboard is checked once");
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/teacher/");
    await page.getByRole("button", { name: "Copy link" }).click();
    await expect(page.getByTestId("copy-status")).toHaveText("Copied.");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      await page.getByTestId("student-link").inputValue(),
    );
    await page.getByRole("button", { name: "Copy HTML" }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("<iframe");
  });

  test("the home page links to it, and nothing is stored", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Assignment links" }).click();
    await expect(page).toHaveURL(/\/teacher\/$/);
    await page.getByRole("checkbox", { name: /Lock this value/ }).first().check();
    expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
    expect(await page.evaluate(() => document.cookie)).toBe("");
  });

  test("its JavaScript stays under the lab limit, and no lab is downloaded", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "the same files are served to every viewport");
    const bodies: Promise<Buffer>[] = [];
    page.on("response", (response) => {
      if (!new URL(response.url()).pathname.endsWith(".js")) return;
      const body = response.body();
      body.catch(() => {});
      bodies.push(body);
    });
    await page.goto("/teacher/");
    await expect(page.getByTestId("student-link")).toBeVisible();
    await page.waitForLoadState("networkidle");
    const files = await Promise.all(bodies);
    const size = files.reduce((sum, body) => sum + gzipSync(body, { level: 9 }).length, 0);
    console.log(`Teacher page: ${(size / 1000).toFixed(1)} KB of 190.0 KB (JavaScript)`);
    // No budget was set for this page: it is held to the lab limit (ADR-009 reports it, the owner decides).
    expect(size).toBeLessThan(190_000);
    // Only the form and the data it lists: not a lab's scene or its charts.
    expect(files.filter((file) => file.includes("Time {n} oscillations"))).toEqual([]);
  });
});
