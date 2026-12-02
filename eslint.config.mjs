import js from "@eslint/js";
import tseslint from "typescript-eslint";

const engineMessage = "The physics engine must stay pure and deterministic (docs/PLAN.md §5.2).";

export default tseslint.config(
  { ignores: ["**/node_modules/**", "**/.next/**", "**/out/**", "**/out-test/**", "**/next-env.d.ts", "**/test-results/**", "**/playwright-report/**"] },
  js.configs.recommended,
  tseslint.configs.strict,
  {
    // Engine boundary: only relative imports, no DOM, clocks or randomness.
    files: ["packages/physics-engine/src/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [{ regex: "^(?!\\.{1,2}/)", message: engineMessage }] },
      ],
      "no-restricted-globals": [
        "error",
        ...[
          "window",
          "document",
          "navigator",
          "localStorage",
          "sessionStorage",
          "fetch",
          "requestAnimationFrame",
          "setTimeout",
          "setInterval",
          "performance",
          "crypto",
          "Date",
          "globalThis",
        ].map((name) => ({ name, message: engineMessage })),
      ],
      "no-restricted-properties": [
        "error",
        { object: "Math", property: "random", message: engineMessage },
      ],
      "no-restricted-syntax": [
        "error",
        { selector: "ImportExpression", message: engineMessage },
      ],
    },
  },
);
