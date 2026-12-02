// `pnpm build:test`: the same build as `pnpm build`, with the test locale, into out-test/.
import { spawnSync } from "node:child_process";

const env = { ...process.env, NEXT_PUBLIC_PHYSICSLAB_TEST_BUILD: "1" };
for (const command of [
  ["node", "scripts/katex-assets.ts"],
  ["next", "build"],
  ["node", "scripts/site-files.ts"],
  ["node", "scripts/precache.ts"],
] as const) {
  const [program, ...args] = command;
  const run = spawnSync(program === "next" ? "pnpm" : program, program === "next" ? ["exec", "next", ...args] : args, {
    env,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (run.status !== 0) process.exit(run.status ?? 1);
}
