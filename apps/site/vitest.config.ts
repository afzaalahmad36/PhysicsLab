import { defineConfig } from "vitest/config";

// Keep Vitest away from the Playwright specs in e2e/.
export default defineConfig({ test: { include: ["test/**/*.test.ts"] } });
