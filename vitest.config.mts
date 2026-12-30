import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// A forgotten Europe/Berlin conversion should fail here, not pass because the developer's
// Mac happens to be in Berlin. Set before the workers start, so they inherit it.
process.env.TZ = "UTC";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    // next-intl's ESM build imports "next/server" without an extension, which Node's
    // loader rejects; letting Vite resolve next-intl fixes the proxy tests.
    server: { deps: { inline: ["next-intl"] } },
    // Kinds of tests: docs/engineering/13-testing-strategy.md.
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "node",
          include: ["src/**/*.test.ts", "scripts/**/*.test.mts"],
          exclude: ["src/**/*.int.test.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "dom",
          environment: "jsdom",
          include: ["src/**/*.test.tsx"],
          setupFiles: ["src/test/setup-dom.ts"],
        },
      },
      {
        // Shares one database, so `pnpm test:int` runs the files one after another.
        extends: true,
        test: {
          name: "int",
          environment: "node",
          include: ["src/**/*.int.test.ts"],
          globalSetup: ["src/test/db/global-setup.ts"],
          setupFiles: ["src/test/db/setup-int.ts"],
        },
      },
    ],
  },
});
