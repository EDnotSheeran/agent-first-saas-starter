import { createLoader } from "nuqs/server";
import { describe, expect, it } from "vitest";

import { searchParsers, searchSerializer } from "./nuqs";

describe("searchParsers (ADR-015 URL state)", () => {
  it("parses a valid enum value from a query string", () => {
    const parsed = createLoader(searchParsers)("?page=settings");
    expect(parsed.page).toBe("settings");
  });

  it("applies the documented default when the key is absent", () => {
    const parsed = createLoader(searchParsers)("");
    expect(parsed.page).toBe("overview");
  });

  it("falls back to the default for an invalid enum value", () => {
    const parsed = createLoader(searchParsers)("?page=unknown");
    expect(parsed.page).toBe("overview");
  });

  it("round-trips through the shared serializer", () => {
    const query = searchSerializer({ page: "settings" });
    const parsed = createLoader(searchParsers)(query);
    expect(parsed.page).toBe("settings");
  });

  it("omits null values from serialized output", () => {
    const query = searchSerializer({ page: null });
    expect(query).not.toContain("page=");
  });

  it("exposes the parser definition as documented by ADR-015", () => {
    // The shared module must expose a usable parser for route handlers.
    const loaded = createLoader(searchParsers)("");
    expect(loaded.page).toBe("overview");
  });
});
