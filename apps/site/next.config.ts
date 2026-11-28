import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  transpilePackages: ["@physicslab/physics-engine"],
};

export default config;
