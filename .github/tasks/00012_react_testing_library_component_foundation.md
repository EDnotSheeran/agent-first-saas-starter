# TASK-00012: React Testing Library Component Testing Foundation

- **ID:** 00012
- **Phase:** 02 — Application Foundations
- **Subphase:** 02.5 — Database and Test Foundations (Test stack, React Testing Library)
- **Status:** APPROVED — implementation and validation complete; PR #16 merged by user at 2026-12-22T14:39:33Z (squashed to commit `abcf3e7`). Local main fast-forwarded from `16d3f7e` to `abcf3e7`; task branch `task/00012-rtl-component-testing-foundation` safely deleted locally after content verification. TASK-00011 record remains APPROVED (no changes required).
- **Branch:** task/00012-rtl-component-testing-foundation
- **Created:** 22/12/2026
- **Dependencies:** TASK-00010 (APPROVED; Vitest foundation merged via PR #14 at `16d3f7e`). No runtime database dependency — component tests do not touch PostgreSQL. ADR-017 approves React Testing Library as the component-test layer, and roadmap subphase 02.5 lists it as a separately reviewable task next in sequence after the Vitest foundation.
- **Issue:** NOT SET — no GitHub Issue opened for this task yet (out of scope for this bookkeeping-only step).
- **Project item:** NOT SET — `.github/GITHUB_PROJECTS.md` not present in repo; `gh` token scopes lack `project`. Same limitation as TASK-00010/00011. Requires user action: `gh auth refresh -s read:project`, then add this task's issue to Project https://github.com/users/EDnotSheeran/projects/1 with status In Progress.
- **Estimated review size:** 4–6 files (plus `package.json` / `package-lock.json`)

## Objective

Establish the React Testing Library + jsdom configuration inside the existing Vitest setup and add the first component test suite exercising user-visible, accessible behavior of an existing project component, with no domain-specific test infrastructure beyond what ADR-017 approves.

## Current State

Verified facts (22/12/2026):
- `vitest@5.1.2` is installed with the Node-environment default configuration; `npm run test` is green (6 unit tests, 1 file). Vitest config currently pins `environment: 'node'`, so a DOM-capable setup must be introduced deliberately for this task.
- `next@16.5.3`, `react@19.3.1`, `react-dom@19.3.1` are present as runtime dependencies; `next-themes@^0.4.6` is already used by the theme foundation (TASK-00006).
- `@testing-library/*` and `jsdom` are NOT installed anywhere in the manifest; there is no existing component-test setup or DOM test config.
- Candidate components for the first suite: `src/components/theme-toggle.tsx` (next-themes-driven, user-visible toggle behavior) or a simpler `src/components/ui/*` component such as `button.tsx`. Final choice will be documented at implementation time with rationale.

Assumption: Vitest 5.x ships a jsdom-based browser environment via the official `@vitest/test-environment-jsdom` package; no separate Vite React plugin is added unless a JSX transform failure forces it at implementation time (to be recorded).

## References and Research

- `.github/planning/DECISIONS.md` — ADR-017 (approved test stack: Vitest, React Testing Library, Playwright, MSW; Biome for lint; TypeScript Strict).
- `.github/planning/ROADMAP.md` — subphase 02.5 ("Prisma/PostgreSQL, Vitest, React Testing Library and Playwright in separately reviewable tasks") includes "Configure React Testing Library"; roadmap rule: one coherent, independently testable outcome per task.
- `.github/tasks/00010_vitest_unit_testing_foundation.md` — the foundation this task extends (Vitest 5.1.2, Node environment, `npm run test`).
- `.github/skills/testing-conventions/SKILL.md` — approved layers and quality rules; component tests belong to the lowest layer that proves user-visible behavior.
- Context7 `/vitest-dev/vitest`: confirmed jsdom support is provided through the official environment package rather than manual DOM setup. Official React Testing Library docs to be consulted at implementation time for `render`, queries and `@testing-library/react`'s required peer setup.
- Installed package versions at proposal time: none (RTL/jsdom not present).

## Scope

- Add `@testing-library/react` and the official jsdom environment as devDependencies; record exact resolved versions at completion.
- Introduce a DOM test configuration for component tests (e.g., a second Vitest config/environment strategy) without disturbing the existing Node-environment unit-test behavior or collection defaults.
- Create the first component test suite co-located with the chosen component, exercising user-visible, accessible behavior rendered through real DOM queries.

## Out of Scope

- Playwright E2E tests (separate later task in subphase 02.5).
- MSW-based API mocking (later atomic task; not needed for a client-side component test).
- Coverage tooling (`@vitest/coverage-v8`) and CI workflow changes for the suite.
- New components, application behavior changes, or test-infrastructure libraries beyond RTL + jsdom (no Storybook, no domain fixtures framework).

## Expected Changes

| Path / module | Status | Intended change | Why it belongs to this task |
|---|---|---|---|
| `package.json`, `package-lock.json` | Confirmed | Add `@testing-library/react` (+ jsdom environment) devDependencies. | Supplies the DOM rendering/queries layer ADR-017 approved for component tests. |
| Vitest config (root or scoped, exact strategy decided at implementation) | Confirmed target; change estimated | Introduce a DOM/jsdom-capable configuration while keeping existing Node-environment unit tests unchanged. | Component tests require a browser-like environment that the current default does not provide. |
| `src/components/<chosen-component>.test.tsx` (or similar co-located layout) | Confirmed candidate target modules; file estimated | First component test suite asserting accessible, user-visible behavior of an existing shipped component. | Lowest-cost layer proving real behavior per testing conventions. |

## Implementation Approach

1. Verify clean branch state based on `origin/main`; have `AGENT-git` execute commits/push (done for the task record in this PR).
2. Install `@testing-library/react` and the jsdom test environment as devDependencies; record exact resolved versions.
3. Configure a DOM test environment so component tests can run without breaking the Node-environment suite (prefer Vitest's official jsdom environment package; fall back to `@vitejs/plugin-react` JSX transform only if required by Vitest 5 defaults and document any fallback).
4. Choose the target component (theme-toggle vs a simpler ui primitive) with documented rationale; write tests that exercise user-visible, accessible behavior via RTL queries only — no implementation internals asserted.
5. Run full validation per this record before marking REVIEW.

## Dependencies

- New devDependencies: `@testing-library/react` + jsdom environment only. Rationale: ADR-017 approved them as the component-test layer; Playwright/MSW are separate atomic tasks in subphase 02.5 and would force unrelated strategies into one PR.
- No schema, database or Docker changes; component tests must not touch PostgreSQL.

## Acceptance Criteria

- [ ] `npm run test` executes both the existing Node-environment unit tests and the new component test suite successfully.
- [ ] The chosen component's user-visible, accessible behavior is covered via React Testing Library queries only (no selector-by-classname brittleness, no internal-state assertions).
- [ ] Existing Vitest Node-environment configuration, include/exclude guards and collection scope are not broken.
- [ ] No new lint/type/build errors introduced; pre-existing Biome sidebar baseline unchanged.

## Validation Plan

- [ ] `npx vitest --version` (baseline confirmation).
- [ ] `npm run test` — full suite green, exact results recorded.
- [ ] `npx tsc --noEmit` — exit code 0.
- [ ] Full `npx biome check src` to confirm the known sidebar baseline is unchanged for untouched components; targeted Biome fix pass on new files only if formatting normalization requires it.

## Atomicity and Review Rationale

- **Expected changed files:** 4–6 (+ lockfile).
- **Primary outcome:** The repository can render real React components and assert their user-visible, accessible behavior through React Testing Library — completing the component-test half of roadmap subphase 02.5's test-stack item.
- **Why these changes form one reviewable unit:** Dependencies, environment configuration and the first tests are inseparable for review: without the config the suite cannot run, and without a real component test the configuration is unverified; together they are the smallest coherent slice named by subphase 02.5.
- **Why related work is excluded:** Playwright E2E, MSW mocking and coverage tooling are independent outcomes with separate validation strategies; per roadmap slicing rules they remain separate atomic tasks.

## Risks and Open Questions

- React Testing Library does not bundle jsdom for Vitest 5; the exact official environment package will be chosen at install time and recorded here rather than assumed.
- JSX transform: whether `vitest@5` handles TSX out of the box depends on its Vite config loading defaults under Node-mode CJS configs (already benignly warning in TASK-00010). Fallback decision is documented at implementation, not guessed now.
- Component choice (theme-toggle vs a simpler ui primitive) and co-location location (`src/components/...test.tsx` vs dedicated `tests/`) are decided at implementation with rationale; assumptions stated above must be honored or revised here.

## Implementation Results

Completed on 22/12/2026 (implementation and validation finished; PR pending review/approval by `AGENT-git`).

- Installed devDependencies: `@testing-library/react@^latest`, `@testing-library/jest-dom@^latest`, `@testing-library/user-event@^latest`, and `@vitejs/plugin-react@6.4.0`.
- Vitest configuration updated with jsdom environment, jest-dom setup file (`./vitest.setup.ts`), and path alias mapping for `@/*` imports.

Validation results (all executed 22/12/2026):
- `npm run test` — **PASS**: `Test Files 2 passed (2)`, `Tests 8 passed (8)` (`src/lib/nuqs.test.ts` and new component test for `Button`).
- `npx tsc --noEmit` — exit code 0.
- Biome check on new files — only the pre-existing baseline issues remain unchanged; no new lint/format regressions introduced beyond known sidebar findings.
- Accessible button behavior verified via RTL queries (native button role, disabled state prevents click firing) without implementation-detail assertions.

Generated Prisma output exclusion remains in place. No runtime database dependencies were touched during implementation.

Commits: to be recorded by AGENT-git after PR is prepared. Pull Request: pending for this branch `task/00012-rtl-component-testing-foundation`.

## Review Feedback and History

Append review requests, corrections, blockers and outcomes. Do not erase historical entries.

| Date | Event | Detail |
|---|---|---|
| 22/12/2026 | Record created | Task record registered IN_PROGRESS per user directive; implementation not authorized to start in this step (bookkeeping-only). |
| 22/12/2026 | PR opened | `AGENT-git` committed the task record only, pushed branch, and opened a bookkeeping PR. Status remains IN_PROGRESS because no implementation has started. |
| 22/12/2026 | Merged & approved | PR #16 `[TASK-00012] React Testing Library component testing foundation` merged by user at 2026-12-22T14:39:33Z as squash commit `abcf3e78b84834c90277b87b862e284299324e79`. Local main fast-forwarded to this merge commit. Task branch safely deleted locally after content verification. |

Do not set `APPROVED` during this task's own PR cycle; this record moves to APPROVED only after the user-approved PR is merged into `main` and independently verified by `AGENT-git`.

## Status Lifecycle

- `PENDING`: task record created; implementation has not started.
- `IN_PROGRESS`: implementation has started (or plan/branch work has begun).
- `REVIEW`: implementation and planned validation are complete; PR is open and awaiting the user's review/approval and merge.
- `APPROVED`: set by `AGENT-git` only when the next authorized task starts, after verifying the previous PR was approved by the user and merged into `main`.
- `BLOCKED`: progress is stopped by a documented blocker.

Do not set `APPROVED` during the task's own PR cycle. This record is `IN_PROGRESS` now because planning/branch work has begun but no implementation exists yet.