// `pnpm review-packet`: regenerates docs/REVIEW_PACKET.md (see review-packet-build.ts). The generator
// reads TypeScript sources that import each other without file extensions, which only the test runner
// resolves, so this runs it there.
import { spawnSync } from "node:child_process";

const run = spawnSync("pnpm", ["exec", "vitest", "run", "test/review-packet.test.ts"], {
  env: { ...process.env, REVIEW_PACKET_WRITE: "1" },
  stdio: "inherit",
  shell: process.platform === "win32",
});
process.exit(run.status ?? 1);
