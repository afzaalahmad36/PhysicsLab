// Smoke, accessibility and budget tests against the static export. Run `pnpm build` first.
import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;
// CI installs Playwright's Chromium; locally use the installed Chrome to avoid a download.
const CHROME = process.env.CI ? {} : { channel: "chrome" as const };
const SMOKE_ONLY = /cross-browser\.spec\.ts/;
const OFFLINE = /offline\.spec\.ts/;
const PSEUDO = /pseudo-rtl\.spec\.ts/;
const NOT_FULL_SUITE = /cross-browser\.spec\.ts|offline\.spec\.ts|pseudo-rtl\.spec\.ts/;
const TEST_PORT = 4174;

export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  // On CI the "github" reporter also writes each failure as an annotation on the run.
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
  },
  projects: [
    {
      name: "desktop",
      testIgnore: NOT_FULL_SUITE,
      // Existing specs run without the service worker, as before Phase 4A; offline.spec.ts tests it.
      use: { ...CHROME, serviceWorkers: "block", viewport: { width: 1280, height: 800 } },
    },
    {
      name: "phone-360",
      testIgnore: NOT_FULL_SUITE,
      use: {
        ...CHROME,
        ...devices["Pixel 5"],
        viewport: { width: 360, height: 740 },
      },
    },
    // Service worker and offline behaviour (Phase 4A), Chromium only. Starts its own servers.
    {
      name: "offline",
      testMatch: OFFLINE,
      use: { ...CHROME, viewport: { width: 1280, height: 800 } },
    },
    // The pseudo-locale (xx-rtl) in the test build, out-test/, at phone width (Phase 4B).
    {
      name: "pseudo-rtl",
      testMatch: PSEUDO,
      use: {
        ...CHROME,
        ...devices["Pixel 5"],
        viewport: { width: 360, height: 740 },
        baseURL: `http://127.0.0.1:${TEST_PORT}`,
        serviceWorkers: "block",
      },
    },
    // Smoke tests only (Phase 4A). Playwright's own Firefox and WebKit builds, not the installed ones.
    {
      name: "firefox",
      testMatch: SMOKE_ONLY,
      use: { ...devices["Desktop Firefox"], viewport: { width: 1280, height: 800 } },
    },
    {
      name: "webkit",
      testMatch: SMOKE_ONLY,
      use: { ...devices["Desktop Safari"], viewport: { width: 1280, height: 800 } },
    },
  ],
  webServer: [
    {
      command: "node e2e/serve.ts",
      url: `http://127.0.0.1:${PORT}/lab/projectile/`,
      env: { PORT: String(PORT) },
      reuseExistingServer: false,
    },
    // The test build, with the pseudo-locale: `pnpm build:test` first.
    {
      command: "node e2e/serve.ts",
      url: `http://127.0.0.1:${TEST_PORT}/`,
      env: { PORT: String(TEST_PORT), SERVE_DIR: "out-test" },
      reuseExistingServer: false,
    },
  ],
});
