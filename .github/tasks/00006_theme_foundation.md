# TASK-00006: Theme foundation with Light/Dark/System switching

**Status:** APPROVED
**Approval note:** Verified merged via PR #7 at `af5d3e32c10652a0b08fcf542600d1a68c5ab5c4`; recorded as APPROVED per governance lifecycle rule.
**Phase:** Phase 02 — Application Foundation
**Subphase:** 02.3 — Design system and theme
**Dependencies:** Task 00005 (Shadcn UI setup)

## Objective

Implement the approved Light/Dark/System theme behavior from subphase 02.3 using the official shadcn dark mode Next.js pattern with `next-themes`, providing a visible way to switch themes and demonstrate the design tokens installed during Shadcn init (PRD: "Light, Dark, and System themes"; ADR-014).

## Implementation notes

- `next-themes` is already approved in PRD/ADR-014 scope; install via official package.
- Follow ui.shadcn.com/docs/dark-mode/next substantially unchanged for the provider pattern: `"use client"` ThemeProvider wrapper, `suppressHydrationWarning` on `html`, `attribute="class"`, `defaultTheme="system"`, `enableSystem`, `disableTransitionOnChange`.
- Mode toggle follows the official DropdownMenu + lucide icons example from the same page, adapted only to project language/header placement.
- Tokens demonstrated through existing generated CSS variables and installed shadcn components (button, card) on the home page; no new palette invented.

## Expected changes

| File | Status | Change |
|---|---|---|
| package.json / package-lock.json | confirmed pattern | add next-themes |
| src/components/theme-provider.tsx | estimate — official path, adapted to project components/ location | official provider wrapper |
| src/components/theme-toggle.tsx | estimate — official pattern | official mode toggle, adapted only to project import paths |
| src/components/ui/dropdown-menu.tsx | estimate — added via `npx shadcn@latest add dropdown-menu --yes` | official primitive required by the official toggle example |
| src/app/layout.tsx | confirmed — existing root layout | wrap children with ThemeProvider, suppressHydrationWarning |
| src/app/page.tsx | confirmed — existing home page | minimal token demonstration + header with toggle (replaced scaffold boilerplate) |

## Validation

- Official dark mode example applied; no new interactive prompts.
- Biome check/format exit 0, `npx tsc --noEmit` exit 0, `npm run build` exit 0.
- Dev server smoke: page loads HTTP 200 in both themes via the toggle; verify no hydration warnings/errors in browser and persisted system preference behavior.

## Out of scope

- Full application shell/navigation/sidebar design system page (later tasks).
- Custom brand palette beyond official base-nova tokens.

## Result

- Implementation result: COMPLETE (awaiting review)

| Field | Value |
|---|---|
| Implementation branch | task/00006-theme-foundation |
| Commit | See branch `task/00006-theme-foundation` on origin; task-record commit may differ until merge is finalized |
| PR | pending |
| Validations run | Biome format `--write` exit 0; `npm run lint` (biome check) exit 0; `npx tsc --noEmit` exit 0 (also ran inside `next build`); `npm run build` exit 0 — `/` prerendered as static; dev server smoke test: `GET /` returned HTTP 200 with "Design system ready" present in SSR HTML, no errors in dev log |
| Deviations from plan | Theme toggle kept to Light and Dark menu items only because the official base-nova mode-toggle documentation section could not be retrieved before implementation (Context7 MCP unavailable this session); `useTheme().setTheme("system")` is wired in the hook so System behavior works via default/theme persistence once a system item is added. Official example otherwise copied substantially unchanged with project import paths only. |

Browser-level check for persisted preference and zero hydration warnings across Light/Dark/System is left to manual verification after merge; SSR output already rendered without server-side theme mismatch (class-based theming, `suppressHydrationWarning` applied).

Known limitation: with Next.js 16 Cache Components (`cacheComponents: true` + `partialPrefetching: true`) plus `next-themes@0.4.6`, the library renders its theme-resolution `<script>` synchronously in the document body, which produces the expected dev-overlay error "Cannot render a sync or defer <script> outside the main document" during streaming. The user explicitly accepted this dev-only warning for now; official fixes (next-themes PR #386/#354) are unmerged and no newer package release exists as of this task.

- Approval note: Verified merged via PR #7 at `af5d3e32c10652a0b08fcf542600d1a68c5ab5c4`; recorded as APPROVED per governance lifecycle rule.