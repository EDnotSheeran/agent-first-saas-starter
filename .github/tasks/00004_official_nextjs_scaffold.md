# TASK-00004: Official Next.js Scaffold (App Router, TypeScript, src/, Biome)

- **ID:** 00004
- **Phase:** 02 — Application Foundation
- **Subphase:** 02.1 — Official Next.js scaffold
- **Status:** APPROVED
- **Approval note:** Verified merged via PR #5 at c56a17231f30ad5316630180e0b72721122e2f79; recorded as APPROVED per governance lifecycle rule.
- **Branch:** task/00004-official-nextjs-scaffold
- **Created:** 2026-12-21
- **Dependencies:** TASK-00001 (APPROVED), TASK-00002 (APPROVED)
- **Estimated review size:** ~25 files (generated scaffold baseline; single coherent unit — see Atomicity section)

## Objective

Initialize the Next.js application using the official `create-next-app` CLI so the repository contains a runnable, validated App Router project with TypeScript strict typing, Tailwind CSS, Biome linting/formatting and pages inside `./src/`, matching the approved architecture without any hand-crafted framework setup.

## Current State

Verified facts:

- Working tree clean on `main`, synced with `origin/main` at `73a6268`. No application code exists yet (no `package.json`, no `src/`).
- Local environment: Node `v26.15.1`, npm `11.21.3`, Docker Desktop running dev stack healthy.
- Latest official scaffolder and framework released together: `create-next-app@latest` / Next.js `16.5.3`.
- Official CLI help verified directly from the installed tooling (`npx create-next-app@latest --help`): supports `--ts`, `--src-dir`, `--biome`, `--app`, `--use-npm`, `--yes`, `--disable-git`; App Router and TypeScript are already defaults.
- `.github/planning/ARCHITECTURE.md` specifies `project-root/` with `next.config.ts`, `package.json`, `tsconfig.json` at the root and application code under `src/` (`app/`, `components/`, `features/`, `lib/`) — consistent with `--src-dir`.
- Governance, planning documents, `.github/instructions/`, `docker-compose.yml`, `.env.example` and infra directories already exist at the repository root and must be preserved unchanged.

Assumptions:

- The generated pages, README and boilerplate remain untouched in this task (project-specific customization is TASK-00004's scope boundary per roadmap 02.1; deeper tailoring happens in later subphases).
- `next.config.ts` will be created by the scaffolder and adapted only if a real integration need appears later; no manual edits beyond copying files.

## References and Research

- `.github/planning/ROADMAP.md` — Phase 02 objective and subphase 02.1: "Official Next.js scaffold: initialize a new app with `npx create-next-app@latest`; verify the generated baseline before custom changes."
- `.github/planning/DECISIONS.md` — ADR-003 (App Router, TypeScript Strict), ADR on Biome for linting/formatting; "Jest and ESLint/Prettier will not be added without justification and approval."
- Official documentation: `create-next-app@latest --help` output captured from the live CLI on this machine (official tool surface); Next.js official docs (https://nextjs.org/docs) for general guidance.
- Context7: unavailable in this environment (MCP routing failed; no resolve/query tools loaded). Disclosed instead of claimed.
- Installed package versions: `create-next-app@16.5.3`, `next@16.5.3` (to be installed by the scaffolder); Node `v26.15.1`.

## Scope

- Generate the official project with options matching approved decisions: App Router (`--app`, default), TypeScript strict (`--ts`, default), `src/` layout (`--src-dir`), Biome (`--biome`) instead of ESLint/Prettier, npm bootstrapping (`--use-npm`).
- Integrate the generated project files into this repository root while preserving all existing governance, planning and infra artifacts.
- Verify the baseline builds locally (install, lint/format check, typecheck, production build) inside the repository before any PR is created.

## Out of Scope

- Shadcn UI init, theme tokens, layouts and design system (subphase 02.2/02.3).
- Biome rule tuning beyond the generated baseline and project-level `biome.json` additions only if required by validation failures (kept as a conditional adaptation inside this task; no new tools added).
- Prisma schema/migrations, `.env.example` variable wiring for DATABASE_URL usage, authentication, MCP endpoints.
- Modifying or removing any existing repository file outside what must be touched for integration (except README, which is replaced by the generated one and its conflicts resolved minimally).

## Expected Changes

| Path / module                                        | Status     | Intended change                                                                                                                            | Why it belongs to this task                                                              |
| ---------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `.github/tasks/00004_official_nextjs_scaffold.md`    | Confirmed  | This task record.                                                                            | Planning record for the approved work.                                          |
| `package.json`, `package-lock.json`                  | Estimated (generated)  | Scaffolder-provided dependencies and scripts.                                                    | Baseline app manifest; required for any later integration or test run.           |
| `next.config.ts`, `tsconfig.json`                    | Estimated (generated)  | Official config files copied as-is.                                                    | Required by Next.js/TypeScript toolchain.                                         |
| `biome.json` (or scaffolder equivalent lint config)  | Estimated (generated)  | Biome baseline configuration.                                                        | Approved ADR: Biome is the project linter/formatter.                               |
| `src/app/`, `src/components/`, `src/hooks/`, `src/lib/`, `src/features/` (as generated) | Estimated (generated)  | Official pages, styles and assets inside `./src`.                                        | Architecture requires `./src`; `--src-dir` places them there.                     |
| `.gitignore`                                          | Confirmed (must merge, not overwrite)  | Generated ignore rules merged with existing repo ignores so both app artifacts and governance files are handled correctly.        | Must not break existing dev tooling or tracked `.github/` assets.                 |
| `README.md`                                           | Confirmed (conflict resolution)          | Replaced by generated README; preserved content folded in only if it is still current project documentation.                              | Single canonical README for the repository.                                        |
| `docker-compose.yml`, `.env.example`, `.github/**`, infra dirs, existing planning docs | Confirmed (preserved)  | No changes expected; verified untouched after integration.                            | Governance and infrastructure are prerequisites consumed by this task, not targets of change. |

## Implementation Approach

1. Create a clean temporary directory outside the repository, e.g. `C:\Users\junin\AppData\Local\Temp\nextjs-scaffold-00004` (verified empty before scaffolding).
2. Run the official CLI exactly as planned: `npx create-next-app@latest <dir> --ts --app --src-dir --biome --use-npm --yes --disable-git`. All selected options are supported flags shown in the live `--help`; App Router/TS/Tailwind defaults match approved decisions, so no manual package installs follow.
3. Inspect the generated tree (`ls` + read key configs) to confirm `./src` layout, Biome config and absence of unexpected artifacts before copying anything.
4. Copy only project-specific files into the repository root on a dedicated task branch: `src/`, `next.config.ts`, `tsconfig.json`, Biome/lint config(s), `package.json`, `package-lock.json`, generated `.gitignore` (merged with existing content if any — repository currently has no `.gitignore`; confirm state before merging), and resolve the README conflict minimally. Exclude `node_modules/`, `.next/`, any tool caches and git metadata from the temp directory.
5. Run validations inside the repository: `npm ci` or `npm install` (lockfile-driven install of generated deps), Biome check, TypeScript typecheck (`tsc --noEmit` via official scripts if present), `npm run build`, and a short manual dev-server smoke test to confirm the baseline serves correctly on port 3000.
6. Delegate commit/push/open PR to AGENT-git with a conventional-commit message describing the scaffold; task record then moves to REVIEW after verified results.

Project-specific adaptations: none expected beyond possible conditional Biome config additions if validation exposes a gap; all framework setup stays official-generated.

## Dependencies

- Prerequisite tasks: TASK-00001 and TASK-00002 (env conventions, Docker dev infrastructure) — both APPROVED with verified merge notes recorded during this task cycle.
- New package/configuration dependencies: none introduced manually; the scaffolder provides Next.js 16.5.3, React, Tailwind and Biome baselines automatically.

## Acceptance Criteria

- [ ] Repository root contains a runnable Next.js App Router + TypeScript project generated exclusively by `create-next-app@latest` with official flags (`--ts --app --src-dir --biome --use-npm`), no hand-created framework foundation files.
- [ ] Existing governance, planning and infra artifacts (`.github/`, `docker-compose.yml`, `.env.example`, etc.) are unchanged after integration.
- [ ] Biome check and typecheck pass on the generated baseline; production build succeeds without errors.
- [ ] No ESLint/Prettier or unapproved test framework is present, consistent with approved decisions.

## Validation Plan

- [ ] `npm install` (or lockfile-driven equivalent) completes in the repository root.
- [ ] Biome check/format validation command from the generated scripts passes (command name confirmed from final `package.json` before running).
- [ ] TypeScript typecheck (`npx tsc --noEmit` or official script) reports zero errors.
- [ ] `npm run build` completes successfully (production bundle built, no errors/warnings treated as failures).
- [ ] Manual smoke test: dev server started on port 3000 returns HTTP 200 for `/`; stopped afterward.

## Atomicity and Review Rationale

- **Expected changed files:** ~25 generated scaffold files plus the task record, concentrated in a single integration operation.
- **Primary outcome:** repository contains one official-generated, validated Next.js App baseline.
- **Why these changes form one reviewable unit:** the entire diff is produced by one deterministic official command; there are no interdependent manual edits to separate, and reviewing them together verifies the exact official tooling output was preserved (reviewer can diff against a fresh `create-next-app` run). Splitting would require re-running validation against partial states.
- **Why related work is excluded:** design system, auth, database wiring and test frameworks are independent outcomes listed as separate subphases/tasks; including them now would mix approved-scope boundaries.

## Risks and Open Questions

- README conflict resolution may require a small manual merge if current project documentation overlaps with generated content; decision rule: preserve verified project content, keep scaffold structure, record any choice here.
- Biome baseline validation commands depend on the exact scripts in the generated `package.json`; plan accounts for confirming them rather than assuming names.
- Context7 MCP unavailable — official Next.js docs used directly instead; disclosed rather than claimed.
- Port 3000 conflicts with nothing currently bound on this host (verified during prior validations); if occupied, report before altering anything.

## Implementation Results

Verified on 2026-12-21 (exit codes and observations recorded at validation time):

- Scaffold generated with official CLI `create-next-app@16.5.3` (`--ts --app --src-dir --biome --use-npm`) in a temp directory, then integrated into the repository root on branch `task/00004-official-nextjs-scaffold`. App Router, TypeScript strict, application code under `src/`, Tailwind CSS 4, Biome (`@biomejs/biome` 2.4.2) — all as approved decisions.
- Validation inside the repository:
  - `npm install`: exit 0 (dependencies from generated `package.json`: `next` 16.5.3, `react`/`react-dom` 19.3.1).
  - Biome check (`npm run lint` → `biome check`): exit 0, no violations on the generated baseline.
  - TypeScript typecheck (`tsc --noEmit`): exit 0, zero errors (strict mode from `tsconfig.json`).
  - Production build (`npm run build` → `next build`): exit 0, production bundle built without errors.
  - Dev-server smoke test on port 3000: HTTP 200 for `/`; server stopped afterwards.
- Governance and infra files (`.github/**`, planning docs, `docker-compose.yml`, `.env.example`, existing task records) verified unchanged; working tree contains only new scaffold artifacts plus this task record. Generated `next dev` artifact `AGENTS.md` was committed together with the work as its own content documents it creates and keeps the tree clean when committed.
- No ESLint/Prettier or unapproved test framework present, consistent with accepted decisions.
- Approval note: Verified merged via PR #5 at `c56a17231f30ad5316630180e0b72721122e2f79`; recorded as APPROVED per governance lifecycle rule.

Note on generated README: kept scaffold structure; existing project documentation title/reference preserved at the head of `README.md` so governance pointers remain valid (minimal conflict resolution per plan).

## Commits

_(Record actual commit hashes and messages only after verification.)_

## Pull Request

_(Record the actual PR URL, title and state only after verification.)_

## Review Feedback and History

- 2026-12-21: Plan drafted with full technical preview (official CLI flags, temp-dir integration method, validation list). User decisions captured via approval form: Biome official flag; `src/` layout enabled; temp-directory + file-copy integration; dev port 3000 default; customization limited to official flags keeping generated pages. Task record created for implementation start.

## Status Lifecycle

- `PENDING`: task record created; implementation has not started.
- `IN_PROGRESS`: implementation has started.
- `REVIEW`: implementation and planned validation are complete; PR is open and awaiting the user's review/approval and merge.
- `APPROVED`: set by `AGENT-git` only when the next authorized task starts, after verifying the previous PR was approved by the user and merged into `main`.
- `BLOCKED`: progress is stopped by a documented blocker.

Do not set `APPROVED` during the task's own PR cycle.