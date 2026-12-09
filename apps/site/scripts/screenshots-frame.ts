// Screenshots of the labs at the sizes of the single-frame pass (Phase 5D), for design review:
// `node scripts/screenshots-frame.ts <label> [light|dark] [full|view]` (after `pnpm build`).
// Writes docs/design/<label>/<view>-<width>x<height>[-dark].png and prints how far each page scrolls.
// "full" shows the whole page (the "before"); "view" shows only what a student sees without scrolling.
// A sixth argument limits the views: a comma list of names such as about,home.
// Not part of the site, not precached, not run in CI. Set CHANNEL=chrome to use the installed Chrome.
import { chromium, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { serve } from "../e2e/static-server.ts";

const label = process.argv[2] ?? "before-5d";
const scheme = process.argv[3] === "dark" ? "dark" : "light";
const fullPage = process.argv[4] !== "view";
const only = process.argv[5]; // optional: a comma list of sizes such as 1280x720,360x740
const names = process.argv[6]?.split(","); // optional: a comma list of view names
const OUT = resolve(import.meta.dirname, "../out");
const TARGET = resolve(import.meta.dirname, "../../../docs/design", label);
const SIZES = [
  [1280, 720],
  [1366, 768],
  [1920, 1080],
  [768, 1024],
  [360, 740],
] as const;

type View = { name: string; path: string; steps?: (page: Page) => Promise<void> };

/** Plays the run to its end, so that the path and the cursor have moved. */
async function played(page: Page) {
  await page.getByRole("button", { name: "Play" }).click();
  await page.waitForTimeout(2500);
}

async function fitted(page: Page) {
  const tab = page.getByRole("tab", { name: "Instrument" });
  if (await tab.count()) await tab.click();
  for (const length of ["0.3", "1", "2", "3"]) {
    await page.getByRole("spinbutton", { name: "Length L (m)" }).fill(length);
    await page.getByRole("button", { name: /^Time \d+ oscillations$/ }).click();
  }
  const graph = page.getByRole("tab", { name: "Graph" });
  if (await graph.count()) await graph.click();
  await page.getByRole("button", { name: "Fit a line" }).click();
}

async function explained(page: Page) {
  await page.locator('[data-testid="prediction"] input[type="radio"]').first().check();
  await page.getByRole("button", { name: "Lock in my answer" }).click();
  await page.getByTestId("timeline").focus();
  await page.keyboard.press("End");
}

/** Phase 5E: three readings and a fitted line in the projectile Measure mode. */
async function readings(page: Page) {
  const tab = page.getByRole("tab", { name: "Instrument" });
  if (await tab.count()) await tab.click();
  for (const height of ["20", "30", "45"]) {
    await page.getByRole("spinbutton", { name: "Launch height h (m)" }).fill(height);
    await page.getByRole("button", { name: "Take reading" }).click();
  }
  const graph = page.getByRole("tab", { name: "Graph" });
  if (await graph.count()) await graph.click();
  await page.getByRole("button", { name: "Fit a line" }).click();
}

const VIEWS: View[] = [
  { name: "pendulum-question", path: "/lab/pendulum/" },
  { name: "pendulum-guided", path: "/lab/pendulum/?mode=guided", steps: played },
  { name: "pendulum-free", path: "/lab/pendulum/?mode=free" },
  { name: "pendulum-advanced", path: "/lab/pendulum/?mode=advanced" },
  { name: "pendulum-measure", path: "/lab/pendulum/?mode=measure&seed=11" },
  { name: "pendulum-measure-fitted", path: "/lab/pendulum/?mode=measure&seed=11", steps: fitted },
  { name: "pendulum-projector", path: "/lab/pendulum/?mode=free&view=projector" },
  { name: "projectile-question", path: "/lab/projectile/" },
  { name: "projectile-explained", path: "/lab/projectile/", steps: explained },
  { name: "projectile-guided", path: "/lab/projectile/?mode=guided", steps: played },
  { name: "projectile-free", path: "/lab/projectile/?mode=free" },
  { name: "projectile-challenge", path: "/lab/projectile/?mode=guided&challenge=target-40" },
  { name: "projectile-measure", path: "/lab/projectile/?mode=measure&seed=4242" },
  { name: "projectile-measure-fitted", path: "/lab/projectile/?mode=measure&seed=4242&noise=1&mystery=0&task=g", steps: readings },
  { name: "pendulum-explained", path: "/lab/pendulum/", steps: explained },
  { name: "home", path: "/" },
  { name: "about", path: "/about/" },
  { name: "notfound", path: "/404.html" },
  { name: "projectile-projector", path: "/lab/projectile/?mode=free&view=projector" },
  { name: "embed-pendulum", path: "/embed/pendulum/?mode=guided" },
  { name: "embed-projectile", path: "/embed/projectile/?mode=guided" },
];

mkdirSync(TARGET, { recursive: true });
const server = await serve(OUT);
const browser = await chromium.launch({ channel: process.env.CHANNEL });
try {
  for (const [width, height] of SIZES) {
    if (only && !only.split(",").includes(`${width}x${height}`)) continue;
    const context = await browser.newContext({
      viewport: { width, height },
      colorScheme: scheme,
      serviceWorkers: "block",
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    for (const view of VIEWS) {
      if (names && !names.includes(view.name)) continue;
      await page.goto(server.origin + view.path);
      await page.locator("main").waitFor();
      if (view.path.includes("/lab/")) await page.locator("main [data-testid], main button").first().waitFor();
      await view.steps?.(page);
      await page.waitForTimeout(600);
      const file = `${view.name}-${width}x${height}${scheme === "dark" ? "-dark" : ""}.png`;
      await page.screenshot({ path: resolve(TARGET, file), fullPage });
      const scroll = await page.evaluate(
        () => document.documentElement.scrollHeight - window.innerHeight,
      );
      console.log(`${file} scrolls ${scroll}px`);
    }
    await context.close();
  }
} finally {
  await browser.close();
  await server.stop();
}
