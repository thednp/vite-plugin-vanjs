import { defineConfig } from "vite-plus";
import vanjs from "vite-plugin-vanjs";

export default defineConfig({
  plugins: [vanjs({ routesDir: "tests/routes" })],
  staged: {
    "*": "vp check --fix",
  },
  fmt: {},
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
    ignorePatterns: ["tests/**"],
    overrides: [
      {
        files: ["**/*.d.ts"],
        rules: {
          "typescript/no-redundant-type-constituents": "off",
          "typescript/triple-slash-reference": "off",
        },
      },
    ],
  },
  test: {
    globals: true,
    include: ["tests/**.test.tsx", "tests/**.test.ts"],
    coverage: {
      provider: "istanbul",
      reporter: ["html", "text", "lcov"],
      enabled: true,
      include: [
        "plugin/*.mjs",
        "meta/*.mjs",
        "router/*.mjs",
        "setup/*.mjs",
        "client/*.mjs",
        "server/*.mjs",
        "jsx/*.mjs",
      ],
    },
  },
});
