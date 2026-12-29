import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["src/**/*.test.ts", "scripts/**/*.test.mts"],
    environment: "node",
    // next-intl's ESM build imports "next/server" without an extension, which Node's
    // loader rejects; letting Vite resolve next-intl fixes the proxy tests.
    server: { deps: { inline: ["next-intl"] } },
  },
});
