// Phase 5F: the footer on every page but the projector and the embeds, the About page, and the claims
// its privacy note makes (no cookies, nothing stored, nothing sent to another site).
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "./helpers";

// eslint-disable-next-line no-empty-pattern
test.beforeEach(({}, testInfo) => {
  test.skip(!["desktop", "phone-360"].includes(testInfo.project.name), "one wide and one narrow window");
});

const FOOTER_PAGES = [
  "/",
  "/about/",
  "/lab/projectile/?mode=guided",
  "/lab/pendulum/?mode=guided",
  "/theory/projectile/",
  "/theory/pendulum/",
  "/teacher/",
  "/offline/",
];

for (const scheme of ["light", "dark"] as const) {
  test.describe(`${scheme} theme`, () => {
    test.use({ colorScheme: scheme });

    for (const path of FOOTER_PAGES) {
      test(`${path}: the footer shows the licences, the draft status and its links`, async ({ page }) => {
        await page.goto(path);
        const footer = page.getByRole("contentinfo", { name: "Site information" });
        await expect(footer).toBeVisible();
        await expect(footer).toContainText("MIT");
        await expect(footer).toContainText("CC BY 4.0");
        await expect(footer).toContainText("Third-party material keeps its own licence");
        await expect(footer).toContainText("Draft");
        await expect(footer).toContainText("TODO-owner");
        await expect(footer.getByRole("link", { name: "About" })).toHaveAttribute("href", "/about/");
        await expect(footer.getByRole("link", { name: "Repository" })).toHaveAttribute(
          "href",
          /^https:\/\/github\.com\//,
        );
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
        ).toBeLessThanOrEqual(0);
      });
    }

    test("About: axe finds nothing, no horizontal overflow, every section is there", async ({ page }) => {
      await page.goto("/about/");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("About PhysicsLab");
      for (const name of [
        "Mission",
        "Who it is for",
        "What the labs do",
        "Review status",
        "How to contribute",
        "Licences and attribution",
        "Privacy",
      ]) {
        await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
      }
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((n) => n.target) }))).toEqual([]);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
      ).toBeLessThanOrEqual(0);
    });
  });
}

test("the embeds have no footer", async ({ page }) => {
  for (const path of ["/embed/projectile/?mode=guided", "/embed/pendulum/?mode=guided"]) {
    await page.goto(path);
    await expect(page.locator("main")).toBeVisible();
    await expect(page.locator(".siteFooter")).toHaveCount(0);
  }
});

test("the projector view hides the footer, and leaving it brings it back", async ({ page }) => {
  for (const lab of ["projectile", "pendulum"]) {
    await page.goto(`/lab/${lab}/?mode=free&view=projector`);
    await expect(page.getByTestId("projector")).toBeVisible();
    await expect(page.locator(".siteFooter")).toBeHidden();
    await page.getByRole("button", { name: "Exit projector view" }).click();
    await expect(page.locator(".siteFooter")).toBeVisible();
  }
});

// The privacy note says what the site does. These are the claims that a browser can check.
test("privacy note: no cookies, nothing stored, nothing requested from another site", async ({ page, context }) => {
  const origin = new URL(page.url() === "about:blank" ? (test.info().project.use.baseURL ?? "") : page.url()).origin;
  const foreign: string[] = [];
  page.on("request", (request) => {
    const url = request.url();
    if (!url.startsWith(origin) && !url.startsWith("data:") && !url.startsWith("blob:")) foreign.push(url);
  });
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() !== "GET") posts.push(`${request.method()} ${request.url()}`);
  });
  for (const path of [...FOOTER_PAGES, "/lab/projectile/?mode=measure&seed=4242", "/lab/pendulum/?mode=measure&seed=11"]) {
    await page.goto(path);
    await expect(page.locator("main")).toBeVisible();
    await touchControls(page);
  }
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => document.cookie)).toBe("");
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  expect(await page.evaluate(async () => (await indexedDB.databases?.())?.length ?? 0)).toBe(0);
  expect(foreign).toEqual([]);
  expect(posts).toEqual([]);
});

/** Use a lab a little: type into a field (which rewrites the address, not any store). */
async function touchControls(page: Page) {
  const field = page.getByRole("spinbutton").first();
  if (await field.isVisible().catch(() => false)) {
    await field.fill("2");
    await field.blur();
  }
}
