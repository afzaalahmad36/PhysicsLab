// Screenshots of the site for design review: `node scripts/screenshots.ts <label> [light|dark]`
// (after `pnpm build`). Writes docs/design/<label>/<view>-<width>[-dark].png. Not part of the site, not
// precached, not run in CI. Set CHANNEL=chrome to use the installed Chrome.
import { chromium, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { serve } from "../e2e/static-server.ts";

const label = process.argv[2] ?? "before";
const scheme = process.argv[3] === "dark" ? "dark" : "light";
const OUT = resolve(import.meta.dirname, "../out");
const TARGET = resolve(import.meta.dirname, "../../../docs/design", label);
const SIZES = [
  { width: 360, height: 740 },
  { width: 1280, height: 800 },
] as const;

type View = { name: string; path: string; steps?: (page: Page, narrow: boolean) => Promise<void> };

const openPanel = async (page: Page, name: string) => {
  const tab = page.getByRole("tab", { name });
  if (await tab.count()) await tab.click();
};

/** Some readings and a fitted line in the pendulum's Measure mode. */
async function fitted(page: Page) {
  await openPanel(page, "Instrument");
  for (const length of ["0.3", "1", "2", "3"]) {
    await page.getByRole("spinbutton", { name: "Length L (m)" }).fill(length);
    await page.getByRole("button", { name: /^Time \d+ oscillations$/ }).click();
  }
  await openPanel(page, "Graph");
  await page.getByRole("button", { name: "Fit a line" }).click();
}

/** Plays the run to its end, so the path and its glow are drawn. */
async function played(page: Page) {
  await page.getByRole("button", { name: "Play" }).click();
  await page.waitForTimeout(4500);
}

/** A prediction answered, then the run played to its end, so the explanation and the results show. */
async function explained(page: Page) {
  await page.locator('input[value="x4"]').check();
  await page.getByRole("button", { name: "Lock in my answer" }).click();
  await page.getByTestId("timeline").focus();
  await page.keyboard.press("End");
}

const VIEWS: View[] = [
  { name: "home", path: "/" },
  { name: "projectile-question", path: "/lab/projectile/" },
  { name: "projectile-guided", path: "/lab/projectile/?mode=guided" },
  { name: "projectile-free", path: "/lab/projectile/?mode=free" },
  { name: "projectile-measure", path: "/lab/projectile/?mode=measure&seed=4242" },
  { name: "projectile-explained", path: "/lab/projectile/", steps: explained },
  { name: "projectile-challenge", path: "/lab/projectile/?mode=guided&challenge=target-40" },
  { name: "projectile-played", path: "/lab/projectile/?mode=free", steps: played },
  { name: "projectile-projector", path: "/lab/projectile/?mode=free&view=projector" },
  { name: "pendulum-question", path: "/lab/pendulum/" },
  { name: "pendulum-guided", path: "/lab/pendulum/?mode=guided" },
  { name: "pendulum-free", path: "/lab/pendulum/?mode=free" },
  { name: "pendulum-advanced", path: "/lab/pendulum/?mode=advanced" },
  { name: "pendulum-measure", path: "/lab/pendulum/?mode=measure&seed=11" },
  { name: "pendulum-measure-fitted", path: "/lab/pendulum/?mode=measure&seed=11", steps: fitted },
  { name: "pendulum-projector", path: "/lab/pendulum/?mode=free&view=projector" },
  { name: "theory-projectile", path: "/theory/projectile/" },
  { name: "theory-pendulum", path: "/theory/pendulum/" },
  { name: "teacher", path: "/teacher/" },
  { name: "embed-pendulum", path: "/embed/pendulum/?mode=guided" },
  { name: "offline", path: "/offline/" },
  { name: "notfound", path: "/404.html" },
];

mkdirSync(TARGET, { recursive: true });
const server = await serve(OUT);
const browser = await chromium.launch({ channel: process.env.CHANNEL });
try {
  for (const size of SIZES) {
    const context = await browser.newContext({
      viewport: size,
      colorScheme: scheme,
      // The build registers a service worker; a screenshot does not need it.
      serviceWorkers: "block",
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    for (const view of VIEWS) {
      await page.goto(server.origin + view.path);
      await page.locator("main").waitFor();
      // A lab appears after its code loads; the canvases draw just after.
      if (view.path.includes("/lab/")) await page.locator("main [data-testid], main button").first().waitFor();
      await view.steps?.(page, size.width < 600);
      await page.waitForTimeout(700);
      const file = `${view.name}-${size.width}${scheme === "dark" ? "-dark" : ""}.png`;
      await page.screenshot({ path: resolve(TARGET, file), fullPage: true });
      console.log(file);
    }
    await context.close();
  }
} finally {
  await browser.close();
  await server.stop();
}
