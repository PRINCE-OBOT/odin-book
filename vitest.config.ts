// vitest.config.ts
import path from "path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node", // or 'jsdom' if you test React components
    globals: true, // lets you skip importing describe/it/expect
    setupFiles: "./app/tests/setup.ts",
    fileParallelism: false,
    sequence: {
      concurrent: false
    }
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./") // Adjust the path as needed
    }
  }
});
