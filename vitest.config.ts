import path from "path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./")
    }
  },
  test: {
    globals: true,
    projects: [
      {
        extends: true,
        test: {
          name: "backend",
          environment: "node",
          setupFiles: "./app/tests/backend/setup.ts",
          include: ["app/tests/backend/**/*.test.ts"],
          fileParallelism: false,
          sequence: { concurrent: false }
        }
      },
      {
        extends: true,
        test: {
          name: "ui",
          environment: "jsdom",
          setupFiles: "./app/tests/ui/setup.ts",
          include: ["app/tests/ui/**/*.test.tsx"],
          fileParallelism: false,
          sequence: { concurrent: false }
        }
      }
    ]
  }
});
