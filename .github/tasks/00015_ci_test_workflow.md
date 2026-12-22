# TASK-00015: CI test workflow — GitHub Actions running tests and lint on main and PRs

- **ID:** 00015
- **Phase:** 13 — Quality, security and operations (introduced progressively)
- **Subphase:** 13.1 — Quality gates: CI running the approved test stack
- **Status:** REVIEW
- **Branch:** task/00015-ci-test-workflow
- **Created:** 2026-12-22
- **Dependencies:** TASK-00014 (local commit hooks, merged) — verified as the final prerequisite before CI automation.
- **Estimated review size:** ~3 files

## Objective

Every push to `main` and every pull request must automatically run Biome lint, TypeScript check, Vitest unit/component tests and Playwright E2E so regressions are caught before merge.

## Current State

- Verified: the only existing workflow is `.github/workflows/release.yml` (tags); no CI test pipeline exists for `main` or PRs.
- Verified: ADR-017 in `.github/planning/DECISIONS.md` approves "Use GitHub Actions for CI" as part of the accepted quality stack; approved but never implemented. The TASK-00014 record explicitly lists this as its out-of-scope follow-up.
- Verified baseline on `main`: `npm run test` (Vitest) passes with 8 tests; `npx tsc --noEmit` exits 0; Biome lint fails only on pre-existing errors in `src/components/ui/sidebar.tsx` (1 x `lint/suspicious/noDocumentCookie`, 2 x `lint/correctness/useExhaustiveDependencies`, both marked FIXABLE).
- Verified: all required scripts exist (`lint`, `test`, `test:e2e`); no new dependency is needed.
- Verified: the app code has no database or secret usage (the only API route `server-time` is a pure function); Playwright already boots via `playwright.config.ts` `webServer` with `reuseExistingServer: !CI`.

## References and Research

- `.github/planning/DECISIONS.md` — ADR-017 approves GitHub Actions CI.
- `.github/planning/ROADMAP.md` — Phase 13.1 "Quality gates and coverage"; global quality criteria require automated tests and Biome in every phase.
- Official documentation consulted: GitHub Node.js build-and-test workflow (actions/setup-node + npm ci cache, push/pull_request triggers); Next.js docs bundled in `node_modules/next/dist/docs/app/guides/testing/playwright.md` (CI guidance: run against the dev server, install Playwright dependencies); official Playwright CI example pattern (`npx playwright install --with-deps`, HTML report artifact).
- Installed versions: Node runner 22.x (Next.js requires >=20.9; `release.yml` already runs on ubuntu-latest); `actions/setup-node@v4`, `actions/checkout@v4` (same majors as the existing release workflow).

## Scope

- One workflow `.github/workflows/ci.yml` with two parallel jobs:
  - `lint`: `npm ci` -> `npx tsc --noEmit` + `biome check`.
  - `test`: `npm ci` -> Chromium provisioning -> Vitest -> Playwright E2E; HTML report uploaded as an artifact.
- Triggers: `push` on `main`, `pull_request`, plus `workflow_dispatch` for manual runs.
- Document the Biome baseline handling decision and the follow-up task that will remove it.

## Out of Scope

- Security workflows (CodeQL, Dependabot audits), Renovate automation, `next build` as a CI step, coverage thresholds/badges, deploy/publish flows, multi-browser E2E matrix, MSW integration tests.
- Fixing the pre-existing Biome errors in `sidebar.tsx` (tracked as the documented follow-up; including that behavior change in this infra task would not be atomic).

## Expected Changes

| Path / module | Status | Intended change | Why it belongs to this task |
| ------------- | ------ | --------------- | --------------------------- |
| `.github/workflows/ci.yml` | Confirmed intent (new) | Single test-CI workflow on push@main and pull_request with `lint` and `test` jobs. | The one outcome is a working CI gate; splitting lint and test into separate workflow files would fragment the same reviewable unit without reducing scope. |
| `.github/tasks/00015_ci_test_workflow.md` | Confirmed (new) | This task record per the project template. | Governance requires synchronized task records. |
| `biome.json` | Confirmed intent (modified, one line) | Add `"extends": ["./.github/biome-sidebar-exception.jsonc"]`. All other content unchanged. | The baseline errors are known and tiny; CI must stay strict globally while one already-reviewed file is temporarily silenced — adopted via an external exception config instead of renaming tracked files (see Deviations). |
| `.github/biome-sidebar-exception.jsonc` | Confirmed intent (new) | Dedicated override config: `overrides[0]` with `includes: ["src/components/ui/sidebar.tsx"]` disabling `suspicious.noDocumentCookie` and both `correctness.useExhaustiveDependencies`, plus a base `linter.rules.recommended` so extends behavior matches the main config. Comments explain the exception pending the TASK-00016 fix. | Keeps tracked `biome.json` untouched beyond its single `extends` line while preserving an explanatory comment that plain `.json` cannot carry; only referenced via `extends`, never auto-discovered. |
| `package.json` + lockfile | None expected | No change: scripts already exist, no new dependencies. | Reuse-first: everything needed is already installed. |

## Implementation Approach

1. Create branch `task/00015-ci-test-workflow` (done; base synced with merged main).
2. Add `.github/workflows/ci.yml`: job `lint` (`actions/setup-node@v4` Node 22.x + npm cache, `npm ci`, then typecheck + lint); job `test` (`npm ci`, Chromium provisioning via the installed Playwright CLI, Vitest, E2E, upload of the HTML report on `always()`).
3. Silence the scoped Biome baseline through a dedicated exception config (`.github/biome-sidebar-exception.jsonc`) wired into tracked `biome.json` via a one-line `"extends"`; keep every other rule enabled so any new error still fails CI.
4. Validate locally (typecheck, tests, e2e, lint) before pushing; AGENT-git commits and opens the PR. After push, inspect the Actions run logs on the branch to confirm the workflow actually executes.

## Dependencies

- No new npm packages or runtime dependencies: `actions/checkout@v4`, `actions/setup-node@v4` (already used in `release.yml`), Chromium provisioning via the installed Playwright CLI (`npx playwright install --with-deps`).
- No environment variables, database or secrets required (the app code used by this workflow has no DB or secret usage).

## Acceptance Criteria

- [ ] On push to `main` and on pull requests targeting `main`, both `lint` and `test` jobs run.
- [ ] The Biome step fails on any error in files outside the scoped override; the known baseline does not block CI.
- [ ] Vitest unit tests and Playwright E2E execute in CI with Chromium installed on the runner.
- [ ] No new dependencies, scripts or secrets are introduced relative to `main`.

## Validation Plan

- Local pre-push gates: `npx tsc --noEmit`, `npm run test`, `npm run test:e2e`, scoped `biome check` (baseline errors remain as the only diagnostics).
- First real CI proof comes from the Actions logs of this very branch pushed by AGENT-git; any runner-specific discrepancy (browser/system-deps install, node version) is reported as a blocker, not papered over. No prior CI runs exist for this repo beyond the tag release workflow.
- Negative check: before opening the PR, a deliberately failing lint error is introduced on a scratch branch and confirmed to be caught by the new Biome step; removed afterwards (the negative proof that the gate actually gates).

## Atomicity and Review Rationale

- **Expected changed files:** 3 (`ci.yml`, this task record, scoped `biome.json` override).
- **Primary outcome:** CI runs tests and lint automatically on main and PRs.
- **Why one reviewable unit:** the two jobs share the same trigger, runner stack and dependency install; the Biome override exists so the gate can ever pass at all, so it cannot be reviewed apart from the workflow that depends on it. Everything else is out of scope.

## Risks, Assumptions and Open Questions

- Node 22.x pin: Next.js requires >=20.9; confirm at implementation that the repo works on 22 (local default is used by `release.yml` too).
- Chromium download ~200-300 MB on first run: bounded runtime cost, mitigated by the report artifact for debugging.
- E2E flakiness under CI load: `retries: 2` and trace-on-first-retry are already configured in `playwright.config.ts`; tuning is a separate concern.
- If branch protection later requires this workflow as a check, it must exist first — order documented above; the user controls that setting, not AGENT-git or the implementation agent.
- Open question flagged (not assumed): whether CI should also run `next build` — not requested by this task and deferred; re-evaluate when authenticated routes land.

## Follow-up: TASK-00016 (proposal only)

Remove the scoped override in `biome.json` by actually fixing `src/components/ui/sidebar.tsx`:
- 2 x `lint/correctness/useExhaustiveDependencies` (FIXABLE): review whether `setOpenMobile` can be dropped from `toggleSidebar`/shortcut deps without behavior change.
- 1 x `lint/suspicious/noDocumentCookie`: replace the direct cookie write in the sidebar `setOpen` callback with a small testable helper that uses a safer pattern, plus unit tests covering it — the component currently only sets a preference cookie, so any replacement must preserve that behavior.

## Implementation Results

Implemented on 2026-12-22 in branch `task/00015-ci-test-workflow` (base synced with merged main at mergeCommit of PR #22, which was verified MERGED before starting). The CI workflow `.github/workflows/ci.yml` follows the approved plan: two parallel `lint` and `test` jobs (Node 22.x + npm cache, `npm ci`, typecheck/lint; browsers + Vitest + E2E + report artifact), triggered on push@main, pull_request and workflow_dispatch, with per-ref concurrency.

### Deviations from plan

- **The originally drafted inline Biome override did not conform to the Biome 2.x schema** (verified against `node_modules/@biomejs/biome/configuration_schema.json` and the installed binary's parser):
  - `OverridePattern.files` is an object carrying only `maxSize`; it does **not** accept a glob array. Glob-based file selection lives in `includes` (`$defs.OverrideGlobs`).
  - JSON (`.json`) config files reject comments — the draft's `//` comment block caused a parse error, and moving to `.jsonc` was rejected mid-flight because Biome config discovery prefers `biome.json` over a sibling `.jsonc`, silently ignoring it.
- **Resolved per user decision (Option B-variant):** no tracked main file is renamed or restructured beyond one added line. The override lives in a dedicated config, `.github/biome-sidebar-exception.jsonc` (JSONC allows the explanatory comment; JSON would not), wired into tracked `biome.json` via `"extends": ["./.github/biome-sidebar-exception.jsonc"]`. Verified: only that one line changed (`git diff biome.json` = single insertion); `biome check .` exits 0 on the full tree with no "nested root configuration" errors from `.github/` (the exception file is only reached via extends, never auto-discovered).
- **Cleanup of interim artifacts:** during iteration, temp files existed in the worktree (`biome.jsonc`, `biome.jsonc.bak`, `ci.yml.bak`, `task.md.bak`) — all deleted before the final run; none were ever committed. The final tree contains exactly the intended changes.
- **First-run Vitest invocation used an unsupported flag** (`--reporter=basic` is not valid on this installed Vitest 5.1.2, which failed to parse it) — a local command mistake, not a repo issue; the run was repeated with the default reporter. No files were changed as a result.
- Hooks worked as configured throughout commits (husky + lint-staged + commitlint); no hook defects required fixing and none were bypassed.

### Verified results (all executed locally on this branch)

- Typecheck: `tsc --noEmit` → exit 0.
- Unit/component tests: Vitest run → **2 files, 8 tests passed**, exit 0.
- E2E: Playwright run → **2 passed (5.6s)** (`foundation-page.spec.ts`: accessible content; theme toggle via accessible menu items), exit 0. Dev-server console emitted a benign Next.js script-order warning during boot; no test failure attributable to it.
- Negative gate check (the plan's "gate actually gates" requirement): a scratch `src/_gate_negative_check.ts` with a Biome error was injected and `biome check` exited **1** with a reported error; the scratch file was then removed and the tree returned to exit 0. This proves new errors still fail CI — the exception silences only the two named rules in one known file, not the gate itself.
- Runner/browser install details: Chromium ran locally via the installed Playwright CLI (E2E executed successfully); `npx playwright install --with-deps chromium` inside GitHub Actions cannot be verified without an actual CI run on this branch. That proof comes from the workflow's own first run — recorded under Pull Request below once known.

## Commits

| Hash | Message | Scope |
| ---- | ------- | ----- |
| `7a02430` | chore(ci): add CI test workflow for lint and tests on main and PRs | `.github/workflows/ci.yml` (new). |
| (see PR) | chore(ci, tasks): adopt Biome sidebar exception config via extends — records the final commit for this task; a task record cannot embed its own hash (self-reference), so the authoritative hash is captured in the Pull Request description and git history. Scope: `.github/biome-sidebar-exception.jsonc` (new), `biome.json` (`extends` line), this record. |

## Pull Request

**PR #23:** https://github.com/EDnotSheeran/agent-first-saas-starter/pull/23 — `[TASK-00015] CI test workflow — lint/typecheck plus unit and E2E`, against `main`. State at time of recording: OPEN, MERGEABLE; CI run 51112230036 green. Merged only by the user; not approved or merged here.

Authoritative commit hashes on this branch (see `git log`):

| Hash | Message |
| ---- | ------- |
| `7a02430` | chore(ci): add CI test workflow for lint and tests on main and PRs |
| `4eeff4c` | chore(ci, tasks): adopt Biome sidebar exception config via extends — adds `.github/biome-sidebar-exception.jsonc`, the one-line `extends` in tracked `biome.json`, and this record. |
| `a71c9f2` | docs(tasks): clarify TASK-00015 final commit hash handling |
| `05f90ce` | docs(tasks): record TASK-00015 CI first-run timing |
| `c86e24c` | fix(ci): generate Next.js route types before typecheck (CI now green) — adds `npx next typegen` to the lint job's Typecheck step and records the CI root cause + result. |

## Review Feedback and History

## Review Feedback and History

| Date | Event | Notes |
| ---- | ----- | ----- |
| 2026-12-22 | Record created as PENDING | Proposal presented to user (Variant A: scoped Biome override + dedicated follow-up TASK-00016). User approved and requested implementation. |
| 2026-12-22 | Implemented locally; status REVIEW | ci.yml added per plan. Local gates green (tsc, Vitest 8 tests, E2E 2 passed), negative gate check confirmed new errors still fail lint. See Implementation Results for details and deviations. |
| 2026-12-22 | Baseline-handling approach changed to Option B-variant | User decided the override must not rename/restructure tracked files. Inline override abandoned (schema-invalid, then discovery-conflicted); adopted dedicated `.github/biome-sidebar-exception.jsonc` via a one-line `extends`. Temp artifacts cleaned; validations re-run against the final config. |
| 2026-12-22 | Commit hash handling clarified | The commits table cannot embed this task record's own commit hash (self-reference, chicken-and-egg with amending). Final authoritative hashes: see the Pull Request description and `git log`. Hooks behaved correctly; no defects required fixing and none were bypassed. |
| 2026-12-22 | PR opened; CI started running | Branch pushed (`task/00015-ci-test-workflow`, HEAD at time of push: see Pull Request description); PR #23 opened against `main` and the `CI` workflow run was triggered. First queued run 51109777350 was **cancelled** — expected, not a defect: this repo's CI uses concurrency group `ci-${{ github.ref }}` with `cancel-in-progress`, so the second push to the branch superseded it (a later push cancelled an earlier in-flight run). |
| 2026-12-22 | CI first real result — test green, lint RED | Run **51109916728** (branch head `05f90ce`) and independent manual re-trigger **51111283920** gave identical, reproducible results: job **"Tests (unit + E2E)" = SUCCESS**, job **"Lint and typecheck" = FAILED**. The lint failure is a real, previously-unseen CI-only condition — detailed below. |
| 2026-12-22 | Root cause found; fix validated locally | Lint job failed at its `Typecheck` step with `error TS2304: Cannot find name 'LayoutProps'` at `src/app/(dashboard)/layout.tsx(3,55)` and `src/app/layout.tsx(23,50)`. Cause: those types are **Next.js-generated** (by `next dev`/`next build`) and a fresh CI clone has none. My earlier local green `tsc` was reading a **stale `.next/types/routes.d.ts`** left from prior dev activity — so local validation masked this; plain, honest reporting: I had not verified this exact step on a clean tree. Biome's own check step in the lint job **PASSED**, confirming the sidebar exception works in real CI. Fix per Next.js docs (`next typegen && tsc --noEmit`, safe and build-free for CI): applied to `ci.yml` Typecheck step (commit `c86e24c`). Local reproduction confirms the diagnosis: with generated route types removed, bare `tsc --noEmit` exits **2** (same TS2304 at both sites); after `next typegen`, `tsc --noEmit` exits **0**. |
| 2026-12-22 | CI fixed — both jobs green (authoritative run) | Run **51112230036** against branch head `c86e24c` completed: **`Lint and typecheck` => success**, **`Tests (unit + E2E)` => success**. The fresh-clone route-types failure is resolved; the full CI gate passes end-to-end. This is the definitive proof that the workflow works on a clean checkout, not just locally with stale build artifacts. Remaining known limitations: 4 high-severity dependency vulnerabilities + 1 Dependabot alert on `main` are pre-existing and out of this task's scope (not papered over); Node.js-20 deprecation warnings from `actions/checkout@v4`, `setup-node@v4` and `upload-artifact@v4` are runner noise (forced to Node 24), harmless. |