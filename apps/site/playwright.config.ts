// Smoke, accessibility and budget tests against the static export. Run `pnpm build` first.
import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;
// CI installs Playwright's Chromium; locally use the installed Chrome to avoid a download.
const CHROME = process.env.CI ? {} : { channel: "chrome" as const };
const SMOKE_ONLY = /cross-browser\.spec\.ts/;

export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
  },
  projects: [
    {
      name: "desktop",
      testIgnore: SMOKE_ONLY,
      use: { ...CHROME, viewport: { width: 1280, height: 800 } },
    },
    {
      name: "phone-360",
      testIgnore: SMOKE_ONLY,
      use: {
        ...CHROME,
        ...devices["Pixel 5"],
        viewport: { width: 360, height: 740 },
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
  webServer: {
    command: "node e2e/serve.ts",
    url: `http://127.0.0.1:${PORT}/lab/projectile/`,
    env: { PORT: String(PORT) },
    reuseExistingServer: false,
  },
});
