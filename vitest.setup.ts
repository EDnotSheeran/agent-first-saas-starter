import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// RTL v16 does not schedule its own unmount when Vitest runs without globals;
// add the documented per-test DOM cleanup so multiple renders within one test
// file cannot accumulate stale elements (affects every component test).
afterEach(() => {
  cleanup();
});
