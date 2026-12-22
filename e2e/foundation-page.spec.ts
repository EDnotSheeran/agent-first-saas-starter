import { test, expect } from "@playwright/test";

test("loads the foundation page with accessible content", async ({ page }) => {
  await page.goto("/");

  // The foundation page renders a semantic H1 that identifies the product.
  const heading = page.getByRole("heading", { name: "Agent-First SaaS Starter" });
  await expect(heading).toBeVisible();

  // The primary call-to-action button is exposed with an accessible role/name,
  // proving Shadcn UI primitives integrate with browser semantics end-to-end.
  const primaryButton = page.getByRole("button", { name: /primary action/i });
  await expect(primaryButton).toBeVisible();
});

test("toggles the theme from light to dark via accessible menu items", async ({
  page,
}) => {
  await page.goto("/");

  // The app shell and the page content both render a toggle labeled
  // "Toggle theme"; they are equivalent user-facing controls. Scope to the
  // first one in DOM order so the interaction is deterministic.
  const trigger = page.getByRole("button", { name: /toggle theme/i }).first();

  await trigger.click();

  // The dropdown exposes a listbox-like role in Base UI; target the visible
  // menuitem labelled "Dark" using accessible queries only.
  const darkOption = page.getByRole("menuitem", { name: "Dark" });
  await darkOption.first().click();

  // The project configures next-themes with `attribute="class"`, so the active
  // theme toggles a `dark` class on <html>. Asserting that class is a stable,
  // user-visible signal without touching component internals.
  await expect(page.locator("html")).toHaveClass(/dark/);
});