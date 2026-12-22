import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Restrict collection to project source so dependency-internal test files
    // (which may reference optional devDeps not installed here) are never run.
    include: ["src/**/*.{test,spec}.?(c|m)[jt]s?(x)"],
    exclude: ["src/generated/**"],
    environment: "node",
  },
});
