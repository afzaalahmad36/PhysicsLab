// `pnpm translation-sheet`: regenerates docs/translation/*.csv (see translation-sheet-build.ts). Runs in the test
// runner for the same reason as review-packet.ts.
import { spawnSync } from "node:child_process";

const run = spawnSync("pnpm", ["exec", "vitest", "run", "test/translation-sheet.test.ts"], {
  env: { ...process.env, TRANSLATION_SHEET_WRITE: "1" },
  stdio: "inherit",
  shell: process.platform === "win32",
});
process.exit(run.status ?? 1);
