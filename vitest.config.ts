import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Reuse the TypeScript path alias (@/*) so component tests can import
    // project modules exactly like the Next.js app does.
    alias: [
      {
        find: "@",
        replacement: new URL("./src", import.meta.url).pathname,
      },
    ],
  },
  test: {
    // Restrict collection to project source so dependency-internal test files
    // (which may reference optional devDeps not installed here) are never run.
    include: ["src/**/*.{test,spec}.?(c|m)[jt]s?(x)"],
    exclude: ["src/generated/**"],
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
  },
});
