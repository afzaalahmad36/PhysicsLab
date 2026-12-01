import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  // Emits lab/projectile/index.html, which any static host serves without rewrites.
  trailingSlash: true,
  transpilePackages: ["@physicslab/physics-engine"],
};

export default config;
