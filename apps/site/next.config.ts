import type { NextConfig } from "next";

// `pnpm build:test` sets this: it also emits the pseudo-locale (for layout tests) into out-test/ and
// leaves out/ (the production export) alone. See src/lib/locale.ts.
const testBuild = process.env.NEXT_PUBLIC_PHYSICSLAB_TEST_BUILD === "1";

const config: NextConfig = {
  output: "export",
  // Always set, so the bundler can drop the test locale from a production build (lib/i18n/load.ts).
  env: { NEXT_PUBLIC_PHYSICSLAB_TEST_BUILD: process.env.NEXT_PUBLIC_PHYSICSLAB_TEST_BUILD ?? "0" },
  // For a static export, distDir is the folder the export lands in (default out/).
  ...(testBuild ? { distDir: "out-test" } : {}),
  // Emits lab/projectile/index.html, which any static host serves without rewrites.
  trailingSlash: true,
  // The files under src/app/[locale] end in .locale.tsx: only a test build counts that as a page, because
  // a production build has no non-English locale and Next refuses a dynamic route with no pages to emit.
  pageExtensions: testBuild ? ["tsx", "ts", "locale.tsx"] : ["tsx", "ts"],
  transpilePackages: ["@physicslab/physics-engine"],
  // English lives at the root and other locales under /[locale]: two root layouts, which need this
  // for their 404 page (src/app/global-not-found.tsx).
  experimental: { globalNotFound: true },
};

export default config;
