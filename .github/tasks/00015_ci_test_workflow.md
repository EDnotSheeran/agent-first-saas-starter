# TASK-00015: CI test workflow — lint/typecheck plus unit and E2E tests

- **ID:** 00015
- **Phase:** Phase 13 — Testing & Production Readiness
- **Subphase:** 13.1 — Quality gates and coverage (CI, unit/integration/E2E tests)
- **Status:** APPROVED
- **Merged:** 2026-12-22, PR #24 squashed merge `dab4c96fac7d1a1bb4566d648cf9e9c557d2e4c5` on `main`
- **Created:** 2026-12-22
- **Dependencies:** None
- **Estimated review size:** 3 files

> Rebuilt from scratch after PR #23 was CLOSED by the user. This record describes the v2 design only; all historical information from closed PR #23 is intentionally not carried over. No separate linter exception configuration file exists in this change.

## Objective

Add a GitHub Actions CI workflow that runs lint, typecheck, unit tests and E2E (Playwright) on pushes to `main` and open pull requests, without introducing any external linter exception configuration files.

## Current State

Verified facts:
- Local `main` at commit 27fcf5d, clean and synchronized with `origin/main`.
- Installed Biome version is 2.4.x (`@biomejs/biome` ^2.4.2).
- Vitest suite currently passes (2 files, 8 tests).
- Playwright E2E exists via the `test:e2e` script.
- There are no existing CI workflows in `.github/workflows/`.

## References and Research

- `.github/planning/ROADMAP.md` — CI/quality tooling phase.
- Official Biome 2.4.x configuration schema (`https://biomejs.dev/schemas/2.4.2/schema.json`).
- Next.js official recipe for generating route types before a standalone `tsc` run: `npx next typegen`.

## Scope

- `.github/workflows/ci.yml`: lint job (typegen, `tsc --noEmit`, `biome check .`) and test job (unit tests + E2E) with cached npm installs, concurrency cancellation and Playwright report upload.
- `biome.json`: one inline `overrides` entry scoped ONLY to `src/components/ui/sidebar.tsx`, disabling two rules there — a baseline exception contained inside the main Biome configuration.
- This task record.

## Out of Scope

- Branch protection rule changes (user-controlled).
- Coverage reporting, badges, artifact deployment beyond the Playwright report upload.
- Any change to application code.

## Implementation Approach

1. Add `.github/workflows/ci.yml` with two jobs as specified in this plan.
2. Edit `biome.json` — single-file edit, inline `overrides` entry scoped to `src/components/ui/sidebar.tsx`; disable exactly `lint/suspicious/noDocumentCookie` and `lint/correctness/useExhaustiveDependencies`. No new config files, no `extends`.
3. Validate locally as described in the Validation Plan.

## Dependencies

- None (no new packages or configuration dependencies).

## Acceptance Criteria

- [ ] CI workflow exists and only references repository scripts/tools that already exist (`npm ci`, `npx next typegen`, `npx tsc --noEmit`, `npx @biomejs/biome check .`, `npx vitest run`, `npm run test:e2e`).
- [ ] No new linter configuration files; the sidebar baseline override lives inline inside `biome.json`.
- [ ] The Biome gate passes locally with the override in place.

## Validation Plan

- [ ] Typecheck: `npx tsc --noEmit` (after `npx next typegen` if required by a fresh clone).
- [ ] Unit tests: `npx vitest run`.
- [ ] E2E: `npm run test:e2e`.
- [ ] Lint gate: `npx @biomejs/biome check .`, plus proving the override is load-bearing by temporarily removing it and confirming exactly the three known sidebar diagnostics return.

## Atomicity and Review Rationale

- **Expected changed files:** 3 (`biome.json`, `.github/workflows/ci.yml`, this task record).
- **Primary outcome:** automated CI lint/typecheck/test gate on main and pull requests.
- **Why one unit:** the workflow, its typegen prerequisite step and the single-file Biome exception are inseparable — the gate cannot run green without both the workflow definition and the inline exception it depends on.

## Risks and Open Questions

- First CI run may need a manual trigger if GitHub Actions is not enabled for the repository or the first public branch; this will be checked after opening the PR.
- E2E tests depend on Chromium being installable via `npx playwright install --with-deps chromium` in the ubuntu-latest runner (official Playwright recipe; assumed supported).

## Result

Executed 2026-12-22 on branch `task/00015-ci-test-workflow-v2`. All validations passed:

| Command | Result |
| ------- | ------ |
| `npx tsc --noEmit` | exit 0 (typegen not required; type state present locally) |
| `npx vitest run` | exit 0 — 2 test files, 8 tests passed |
| `npm run test:e2e` | exit 0 — 2 Playwright tests passed (Chromium) |
| `npx @biomejs/biome check src/components/ui/sidebar.tsx` (override active) | exit 0, no diagnostics |
| Same command with override temporarily removed | exit 1 — exactly `lint/suspicious/noDocumentCookie` x1 plus `lint/correctness/useExhaustiveDependencies` x2 in sidebar.tsx; restored afterwards |

Deviations: the `npx next typegen` step in `ci.yml` was kept per plan (required on a fresh CI clone even though local run succeeded without it, since the route types may not be present in a clean clone after npm ci). No other deviations.

### GitHub Actions

Both jobs of PR #24's CI workflow completed SUCCESS at commit `a2734fe`. The runs were triggered by a clean retrigger (`ci: retrigger workflow...`) that superseded duplicate `pull_request` event runs previously queued on `ecc700d`. Per-job durations are not recorded here; both jobs completed successfully.

## Commits

| Hash | Message |
| ---- | ------- |
| `a60bb60` | ci(test): add CI lint/typecheck and test workflow |
| `ecc700d` | docs(tasks): finalize TASK-00015 record for review |
| `a2734fe` | ci: retrigger workflow to refresh PR checks after superseded duplicate runs |

The husky pre-commit hook ran without `--no-verify`.

## Pull Request

- **PR:** [#24](https://github.com/EDnotSheeran/agent-first-saas-starter/pull/24) — `[TASK-00015] CI test workflow — lint/typecheck plus unit and E2E tests (no external exception config)`
- **State:** MERGED by user on 2026-12-22T17:58:10Z; supersedes closed PR #23.
- **Merged commit:** `dab4c96fac7d1a1bb4566d648cf9e9c557d2e4c5` (squashed merge onto main)

## Review Feedback and History

- Closed PR #23 was rejected by the user because it introduced a separate linter exception configuration file. This rebuild keeps everything in one place: the baseline override is inline inside `biome.json`.

## Status Lifecycle

- `IN_PROGRESS`: implemented on `task/00015-ci-test-workflow-v2` (v2, rebuilt after PR #23 was closed by the user).
- `REVIEW`: PR #24 opened and CI verified green at commit `a2734fe`.
- `APPROVED`: set by AGENT-git on 2026-12-22 after verifying the user's merge of PR #24 (`dab4c96`); this record is being finalized on branch `chore/task-approval-00015-records`. Task branches deleted from local and remote.

## Notes and Blockers

- None outstanding at approval.