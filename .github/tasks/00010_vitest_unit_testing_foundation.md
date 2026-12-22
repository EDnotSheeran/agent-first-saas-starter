# TASK-00010: Vitest Unit Testing Foundation

- **ID:** 00010
- **Phase:** 02 — Application Foundations
- **Subphase:** 02.5 — Database and Test Foundations (Test stack)
- **Status:** APPROVED
- **Branch:** task/00010-vitest-unit-testing-foundation (created 22/12/2026 from origin/main at `83116a8`)
- **Created:** 2026-12-22
- **Dependencies:** TASK-00002 (APPROVED), TASK-00008 (APPROVED; PR #10 merged at `6f09538ce6b7b602aa6d02809fe55bd01598e02a`). No runtime dependency on TASK-00009 — unit tests do not touch PostgreSQL. ADR-017 (Vitest, React Testing Library, Playwright, MSW approved as the test stack).
- **Issue:** https://github.com/EDnotSheeran/agent-first-saas-starter/issues/13 (opened 22/12/2026)
- **Project item:** NOT SET — `.github/GITHUB_PROJECTS.md` not present in repo; gh token scopes lack `project`. Requires user action: `gh auth refresh -s read:project`, then add Issue #13 to Project https://github.com/users/EDnotSheeran/projects/1 with status In Progress.
- **Estimated review size:** 3–4 files (plus `package-lock.json`)

## Objective

Establish Vitest as the project's unit-test runner with a working `npm run test` command and the first focused unit tests for pure, Node-compatible logic, without adding domain-specific test infrastructure.

## Current State

Verified facts:
- No test runner exists: `package.json` has only `dev`, `build`, `start`, `lint` (`biome check`) and `format`. Zero `*.test.*`/`*.spec.*` files exist anywhere (confirmed by glob).
- ADR-017 in `.github/planning/DECISIONS.md` approves Vitest (unit/integration), React Testing Library (components), Playwright (E2E) and MSW (API mocking); Biome for lint; TypeScript Strict.
- `.github/skills/testing-conventions/SKILL.md` defines the approved layers and requires choosing the lowest-cost layer that proves behavior.
- Roadmap subphase 02.5 explicitly requires Vitest, React Testing Library and Playwright as separately reviewable tasks. The Prisma item of this subphase is complete (TASK-00009 merged via PR #12).
- Candidate pure logic already present: `src/lib/nuqs.ts` (ADR-015 URL-state parsers, Node-testable), `src/lib/navigation.ts` (exported static navigation data; icon components are typed and safe to import under Node/Vitest defaults).
- Repository state verified via `AGENT-git` on 2026-12-22: largest task ID is `00009`, no duplicates or malformed IDs; `origin/main` head is `83116a831b4d994663d3b82460c99055060c3ac2`.

Assumption: Vitest's zero-config defaults (Node environment, `**/*.{test,spec}.?(c|m)[jt]s?(x)` include pattern) are sufficient for this task; the exact resolved `vitest` version will be recorded at implementation time.

## References and Research

- `.github/planning/DECISIONS.md` — ADR-017 (approved test stack).
- `.github/planning/ROADMAP.md` — subphase 02.5 (Prisma/PostgreSQL, Vitest, RTL and Playwright as separate tasks).
- `.github/skills/testing-conventions/SKILL.md` — approved layers and quality rules; `src/lib/nuqs.test.ts`-style co-location follows this skill.
- Context7 `/vitest-dev/vitest` (reputation High): confirmed Vitest runs with no config file, default environment `node`, default include `**/*.{test,spec}.?(c|m)[jt]s?(x)`; a `vitest.config.ts` has priority over `vite.config.*`; official minimal config pattern is `defineConfig({ test: { … } })` from `vitest/config`.
- Official Vitest docs consulted: `docs/guide/index.md` (test script), `docs/config/index.md` (config file search order and overrides).
- Installed package versions at proposal time: none.

## Scope

- Add `vitest` as a devDependency (no React/Vite plugins; Node environment only in this task).
- Add scripts `"test": "vitest run"` and `"test:watch": "vitest"` to `package.json`.
- Create a minimal root `vitest.config.ts` pinning `environment: 'node'` and excluding `src/generated/**` from test collection.
- Create the first focused unit test file for existing pure logic in ADR-015 territory (`src/lib/nuqs.test.ts`).

## Out of Scope

- React Testing Library component tests (next atomic task in subphase 02.5).
- Playwright E2E tests (separate later task).
- MSW-based boundary mocking and coverage tooling (`@vitest/coverage-v8`).
- CI workflow changes for the test suite (Phase 13 quality-gate work is separately tracked; adding now expands scope).
- Test directory restructuring or architecture documentation beyond this record.

## Expected Changes

| Path / module | Status | Intended change | Why it belongs to this task |
|---|---|---|---|
| `package.json`, `package-lock.json` | Confirmed | Add `vitest` devDependency and test scripts. | Supplies the runner that produces the observable result. |
| `vitest.config.ts` | Estimated | Official minimal config with Node environment and generated-code exclusion. | Deterministic, documented configuration surface for the suite. |
| `src/lib/nuqs.test.ts` | Confirmed target module; file estimated | First unit tests covering ADR-015 search parsers (valid/default/invalid values and serialization round-trip). | Lowest-cost layer proving real, already-shipped behavior per testing conventions. |

## Implementation Approach

1. Verify a clean checkout from `origin/main`; have `AGENT-git` create branch `task/00010-vitest-unit-testing-foundation`.
2. Install `vitest@<latest>` as devDependency; record the exact resolved version in this record at completion.
3. Write root `vitest.config.ts` using `defineConfig` from `vitest/config`, copying the official example almost unchanged and adapting only the `test.exclude` entry for `src/generated`; rely on Vitest defaults for environment/include (stated explicitly in config comments).
4. Add `"test": "vitest run"` and `"test:watch": "vitest"` to existing scripts (do not replace any existing script).
5. Write `src/lib/nuqs.test.ts` covering: valid enum parse, default when missing, fallback for invalid input, and parse/serialize round-trip; avoid flaky timing or DOM assumptions.
6. Run full validation per this record before marking REVIEW.

## Dependencies

- New devDependency: `vitest` only. Rationale: ADR-017 approved it; React Testing Library/Playwright are later atomic tasks in the same subphase and would force unrelated test strategies into one PR.
- No schema, database or Docker changes.

## Acceptance Criteria

- [ ] `npm run test` executes Vitest and reports a passing suite.
- [ ] ADR-015 parser behavior is covered with success, default and invalid-boundary cases (no implementation details asserted).
- [ ] No new lint/type/build errors introduced; pre-existing Biome sidebar baseline unchanged.
- [ ] Generated Prisma output is excluded from test collection.

## Validation Plan

- [ ] `npx vitest --version`.
- [ ] `npm run test` — green suite, exact result recorded.
- [ ] `npx tsc --noEmit`.
- [ ] Targeted `npx biome check src/lib/nuqs.test.ts vitest.config.ts package.json`, then full `npx biome check src` to confirm the known sidebar baseline is unchanged.

## Atomicity and Review Rationale

- **Expected changed files:** 4 (+ lockfile).
- **Primary outcome:** The repository has a functioning Vitest unit-test foundation with proven behavior on already-shipped ADR-015 logic.
- **Why these changes form one reviewable unit:** Runner, configuration, script and the first tests cannot be reviewed or validated independently; together they are the smallest coherent test-foundation slice named by roadmap subphase 02.5.
- **Why related work is excluded:** RTL component tests, E2E, MSW, coverage and CI gates are independent outcomes with separate validation strategies per ADR-017 and roadmap slicing rules.

## Risks and Open Questions

- Vitest version resolution on Node 26 / React 19 peers will be decided at install time; no manual overrides are planned.
- Co-location of tests (`src/lib/nuqs.test.ts`) is an assumption consistent with testing conventions; a dedicated `tests/` layout can be requested before implementation if preferred.

## Implementation Results

Completed on 22/12/2026 (implementation and validation finished; PR pending via `AGENT-git`).

- Installed `vitest@5.1.2` as devDependency on Node v26.15.1. Peer install succeeded without `--legacy-peer-deps`.
- Bumped `@types/node` from `^20` to `^24.0.0` in the root manifest. **This deviation absorbs TASK-00011**: Vitest 5.x peers require `@types/node ^22 || >=24`, and the project ships `@types/node@^20`. The manifest update was executed as part of this task because no separate TASK-00011 implementation exists; see the TASK-00011 record for final disposition.
- Added scripts: `"test": "vitest run"`, `"test:watch": "vitest"` (no existing script replaced).

Config deviations from the original plan, both necessary and recorded here:
1. The planned `exclude: ["src/generated/**"]` **replaces** Vitest's defaults (`'**/node_modules/**'`, `'**/.git/**'`) instead of merging with them. The full default exclude had to be restored or Vitest swept dependency-internal test files (`fast-uri`, `find-my-way`, `zod`, etc.), producing ~16 failures from missing optional devDeps — unrelated project noise.
2. An explicit `include: ["src/**/*.{test,spec}.?(c|m)[jt]s?(x)"]` was added as the stronger guard: it restricts collection to project source regardless of what a dependency might add under `node_modules`. This is stricter than the plan's rely-on-defaults assumption.
3. Test files require explicit `{ describe, it, expect }` imports from `vitest` rather than relying on injected globals; Vitest 5 does not auto-inject them (`globals: false`). Explicit imports were chosen (testing conventions favor explicitness and tree-shakeability). The config comment documents the decision.
4. Known benign warning observed at runtime: Vite warns about ESM syntax in `vitest.config.ts` loaded as CommonJS because `package.json` has no `"type": "module"`. No functional impact; not acted on since adding `"type": "module"` is an out-of-scope manifest-level change and the warning disappears once Vite's native config loader becomes default.

Validation results (all executed 22/12/2026):
- `npm run test` — **PASS**: `Test Files 1 passed (1)`, `Tests 6 passed (6)` (`src/lib/nuqs.test.ts`).
- `npx tsc --noEmit` — exit code 0, no output.
- Biome check on new files (`npx biome check --write src\lib\nuqs.test.ts vitest.config.ts`) — normalized line endings and import ordering; full check afterwards shows only the pre-existing `src/components/ui/sidebar.tsx` baseline (1 `noDocumentCookie` warning, 2 `useExhaustiveDependencies` errors from TASK-00008), unchanged.
- ADR-015 parser coverage verified: valid parse, documented default when key absent, fallback for invalid enum value, serializer round-trip, and null omission — all green.

Generated Prisma output exclusion is in place (`exclude` includes `src/generated/**` alongside the restored defaults).

## Commits

- `1954b77744bae302612d216e6ea9822660935de5` — `test(vitest): add unit testing foundation with Vitest 5 and @types/node ^24`
- `e346a91c7f1dafec705ae8d9f86e7c8bbc6292a4` — `chore(tasks): record TASK-00010 implementation results and create TASK-00011`

Pushed to `origin/task/00010-vitest-unit-testing-foundation`; remote ref verified by `AGENT-git`.

## Pull Request

- **PR:** https://github.com/EDnotSheeran/agent-first-saas-starter/pull/14
- **Title:** `[TASK-00010] Vitest unit testing foundation`
- **State:** OPEN, targeting `main`; closes Issue #13 on merge. Project item status deferred (gh token lacks `read:project`).

## Review Feedback and History

Append review requests, corrections, blockers and outcomes. Do not erase historical entries.

| Date | Event | Detail |
|---|---|---|
| 22/12/2026 | Proposed | Plan preview presented during planning conversation; roadmap subphase 02.5 test-stack item selected as next atomic task after TASK-00009 merge. |
| 22/12/2026 | Record created | Task record registered as PENDING per project-planner workflow; implementation not authorized to start yet. |
| 22/12/2026 | Approved | User approved plan at 10:19 local time; branch creation authorized. |
| 22/12/2026 | Implemented | Implementation and validation complete (see Implementation Results); deviations documented there. |
| 22/12/2026 | PR opened | `AGENT-git` committed (`1954b77`, `e346a91`), pushed, and opened PR #14. Task moved to REVIEW pending user approval/merge of the PR. |
| 22/12/2026 | Merged & approved | User reported merge; `AGENT-git` verified PR #14 MERGED (squash commit `16d3f7eaba5fb65ce5344d275b90170e8346cad2`, parent `4da2531`), Issue #13 auto-closed, local `main` fast-forwarded in sync, merged branch cleaned up. Record transitioned to APPROVED per lifecycle rule 5. Project item still not set (gh token lacks `read:project`). |

Do not set `APPROVED` during the task's own PR cycle; this record was moved to APPROVED only after the user-reported merge of PR #14 was independently verified by `AGENT-git`.

## Status Lifecycle

- `PENDING`: task record created; implementation has not started.
- `IN_PROGRESS`: implementation has started.
- `REVIEW`: implementation and planned validation are complete; PR is open and awaiting the user's review/approval and merge.
- `APPROVED`: set by `AGENT-git` only when the next authorized task starts, after verifying the previous PR was approved by the user and merged into `main`.
- `BLOCKED`: progress is stopped by a documented blocker.

Do not set `APPROVED` during the task's own PR cycle.