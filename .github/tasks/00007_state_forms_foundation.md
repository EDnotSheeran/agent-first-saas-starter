# TASK-00007: Application State and Form Foundations

## Summary

Install the client-side state, URL-state, and form libraries approved by ADR-015 and wire a minimal, verified integration slice for each. This establishes the reusable foundations that every feature in Phase 02 depends on.

**Status:** APPROVED
**Approval note:** Verified merged via PR #9 at `8a9c2574c3dece1793baba7a2a780e2eeaaeca02`; recorded as APPROVED per governance lifecycle rule.
**Phase:** 02 — Backend & Frontend Core
**Subphase:** 02.4 — Application state, forms and navigation foundations
**Depends On:** TASK-00001 (Env/Secrets Conventions), TASK-00006 (Theme Foundation)

## Context

- Roadmap subphase 02.4 requires the approved state libraries to be configured with minimal integration slices.
- ADR-015 assigns one responsibility per library: SWR for client-side remote data caching, Zustand only for global UI state, nuqs for URL-synchronized state, React Hook Form + Zod for forms.
- ADR-003 requires Client Components only where browser interactivity is needed; the slice must respect that boundary.

## Acceptance Criteria

1. `swr`, `zustand`, `nuqs`, `react-hook-form` and `zod` are installed with resolved versions, and TypeScript imports work.
2. A shared SWR fetcher lives in an app-level module (estimated path `src/lib/`) so feature code never re-implements `fetch(...).then(r => r.json())`.
3. A single small Zustand store demonstrates a global UI state pattern (UI-state only, no server or URL-owned data mirrored into it).
4. One Client Component uses `nuqs` query parsers to keep search params synchronized with typed state.
5. One Client Component uses React Hook Form + Zod with a visible validation error path, proving form validation is wired correctly.
6. `biome check`, `tsc --noEmit`, `next build` and Biome formatting exit 0 after the changes.

## Scope (In)

- Library installation in `package.json`.
- Minimal integration slices for SWR, Zustand, nuqs and React Hook Form + Zod.
- Documentation updates required by this change.

## Out of Scope

- Feature-specific data fetching tied to real business domains or a database schema.
- Server-side state management decisions (belongs to feature tasks).
- Internationalization, error boundaries, logging foundations (Subphase 02.6, TASK-00015).
- Navigation shell/route work beyond the demo slice (Subphase 02.5, TASK-00008).

## Implementation Approach (preview)

- Install approved libraries via `npm install swr zustand nuqs react-hook-form zod`.
- Add a shared fetcher module so SWR usage stays thin, per SWR's documented reusable-hook pattern.
- Use the official Nuqs Next.js App Router integration (typed query parsers) and React Hook Form + Zod resolver conventions; verify against official docs at implementation time.
- Keep each slice inside small Client Components to preserve Server Component defaults.

## Validation Checklist

- [x] `biome check --write src` applied (organizeImports and useImportType auto-fixes)
- [x] `biome check` clean — after a11y fixes in generated `field.tsx` (`useSemanticElements`, `noDoubleEquals`)
- [x] `npx tsc --noEmit` clean
- [x] `npm run build` passes (static output: `/`, `/_not-found`; nuqs consumer wrapped in `<Suspense>`; Cache Components prerendered without CLIENT_HOOK_DYNAMIC error)

## Risks and Decisions

- **Resolved:** `nuqs` exports `useQueryState` and parsers from the main module only; adapter subpaths (`nuqs/adapters/next/app`) expose `NuqsAdapter` for provider wiring.
- **Resolved:** Base UI has a native `Form` with `errors` support, but there is no shadcn FormProvider in this registry output and RHF's plain `<form>` does not supply Base UI's field context, so the form slice uses RHF `useForm` + `zodResolver` with `Controller` render props over accessible `Label`/`Input` markup. Deviation recorded here because it diverges from the forms skill's Field wrapper expectation.
- The demo slices are rendered on the home page to keep them verifiable without a route matrix (navigation shell is TASK-00008).

## Task History

| Date | Event | Commit / PR |
| --- | --- | --- |
| 2026-12-21 | Task proposed by Project Planner; user approved plan and merge of previous tasks | Branch `task/00007-state-forms-foundation` |
| Implementation complete | RHF+Zod, SWR (via `/api/server-time`), nuqs enum state, Zustand UI store wired with demo slices on the home page; biome/tsc clean | pending commit |
| 2026-12-21 | PR #9 verified MERGED at merge commit 8a9c257 on origin/main; task marked APPROVED when authorized start of TASK-00008 (subphase 02.4) | PR #9 / merge commit 8a9c257 |

## Notes

- This task is the foundation for Phase 02 feature work. Feature tasks (TASK-00009+) will build on these slices instead of re-wiring libraries per feature.
- Installed versions: `swr@2.5.1`, `zustand@5.1.0`, `nuqs@2.10.3`, `react-hook-form@7.94.0`, `zod@4.6.7`, `@hookform/resolvers@7.0.24`.
- `zod@4` is used via `@hookform/resolvers` v7; the demo form uses plain string inputs rather than Zod-specific syntax, keeping the slice framework-portable.
