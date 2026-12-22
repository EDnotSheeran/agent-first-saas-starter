# TASK-00009: Prisma 7 PostgreSQL Foundation

- **ID:** 00009
- **Phase:** 02 — Application Foundations
- **Subphase:** 02.5 — Prisma 7 PostgreSQL Foundation
- **Status:** REVIEW
- **Branch:** `task/00009-prisma-postgres-foundation`
- **Created:** 2026-12-21
- **Dependencies:** TASK-00002 (APPROVED), TASK-00008 (APPROVED; PR #10 merged at `6f09538ce6b7b602aa6d02809fe55bd01598e02a`)
- **Issue:** [#11 — TASK-00009: Prisma 7 PostgreSQL Foundation](https://github.com/EDnotSheeran/agent-first-saas-starter/issues/11)
- **Approved by:** User — approved plan and authorized start (2026-12-21)
- **Estimated review size:** 4–7 configuration/source paths, plus generated client output as applicable

## Objective

Establish Prisma 7 as the PostgreSQL persistence foundation and provide a server-only Prisma Client singleton using the PostgreSQL driver adapter, without adding domain models or database migrations.

## Current State

- The task branch was created from the fetched `origin/main` at `6f09538ce6b7b602aa6d02809fe55bd01598e02a` (the verified merge commit of TASK-00008).
- TASK-00002 is recorded as `APPROVED`; TASK-00008 was verified merged through PR #10 and marked `APPROVED` as this authorized task began.
- Implementation and validation are complete. Per user direction (2026-12-21), retain the approved Prisma 7.10.1 versions without overrides or downgrade, and disclose the high-severity transitive advisories in the Pull Request.
- Installed Prisma packages resolve to `7.10.1`; `pg` resolves to `8.23.1` and `dotenv` to `18.0.10`.

## References and Research

- Approved implementation plan for TASK-00009 (user-approved 2026-12-21): Prisma 7.10.1-aligned client/adapter/CLI, CLI-generated configuration filename, empty-of-domain-models schema, PostgreSQL adapter singleton, and non-destructive database smoke check.
- Official Prisma ORM documentation consulted by the planner:
  - [Prisma CLI reference](https://www.prisma.io/docs/orm/reference/prisma-cli-reference) — `init`, `generate`, and `db execute`.
  - [Prisma config reference](https://www.prisma.io/docs/orm/reference/prisma-config-reference) — Prisma 7 configuration.
  - [Prisma schema models](https://www.prisma.io/docs/orm/prisma-schema/overview/models) and [schema generators](https://www.prisma.io/docs/orm/prisma-schema/overview/generators).
  - [Prisma PostgreSQL connector](https://www.prisma.io/docs/orm/overview/databases/postgresql).
- Context7 Prisma ORM docs for `7.10.1` supplied the README and PostgreSQL `adapter-pg` usage, including `PrismaPg` with `connectionString`.
- The installed official CLI emitted `prisma7.config.ts`; that exact filename was retained. The installed `prisma@7.10.1` rejects `generate --allow-no-models` as an unknown option, although the CLI reference consulted documents it. Its `generate` command succeeds without that flag and permits an empty schema by default; see results below.
- Known TASK-00008 full-Biome baseline: two `useExhaustiveDependencies` findings for stable `setOpenMobile` dispatchers and the intentional `noDocumentCookie` warning in `src/components/ui/sidebar.tsx`. This task did not modify that file. The generated output is excluded from Biome; see results below.

## Scope

- Add Prisma 7.10.1-aligned `@prisma/client` and `@prisma/adapter-pg`, plus compatible `pg`.
- Add `prisma` and `dotenv` as development dependencies, aligned to the approved Prisma 7.10.1 setup.
- Initialize PostgreSQL using the official CLI command and retain its generated configuration filename:
  `npx prisma init --datasource-provider postgresql --output ../src/generated/prisma`
- Keep the Prisma schema free of domain models and generate the client with the CLI-supported command; Prisma 7.10.1 rejects the documented `--allow-no-models` flag.
- Add `src/server/database/client.ts` as a `server-only` singleton configured with `PrismaPg`.
- Exercise the Prisma CLI against PostgreSQL with `prisma db execute --stdin` and `SELECT 1;`.

## Out of Scope

- Domain models, application data-access features, migrations, seeds, and domain services.
- Database reset/drop or destructive database commands.
- Any changes to Docker/Compose configuration.
- Fixing the pre-existing full-Biome findings in the TASK-00008 generated sidebar.
- Committing database credentials or other secrets.

## Expected Changes

| Path / module | Status | Intended change | Why it belongs to this task |
|---|---|---|---|
| `package.json`, `package-lock.json` | Estimated | Add the approved Prisma, PostgreSQL adapter/driver, and dotenv dependencies. | Required to provide the Prisma 7 PostgreSQL runtime and CLI. |
| Prisma configuration file emitted by `prisma init` | Estimated | Preserve the exact CLI-generated filename and configure the PostgreSQL datasource as required by Prisma 7. | Keeps configuration aligned with the installed CLI instead of conflicting examples. |
| `prisma/schema.prisma` | Estimated | Establish the PostgreSQL schema/client generator without domain models. | Provides the empty initial schema for this foundation task. |
| `src/generated/prisma/` | Estimated | Generate the model-free client using the CLI-supported invocation. | Supplies the generated Prisma Client entry point without introducing domain models. |
| `src/server/database/client.ts` | Confirmed | Export a `server-only` Prisma Client singleton configured with `PrismaPg`. | Provides the server-side database client boundary. |
| `biome.json` | Confirmed | Exclude only `src/generated` from Biome processing. | Avoids formatter/import diagnostics in generated code without weakening rules for authored source. |
| `.github/tasks/00009_prisma_postgres_foundation.md` | Confirmed | Record approved scope, acceptance criteria, validation and actual task outcomes. | Governance requires an auditable task record. |

## Implementation Approach

1. Install `@prisma/client`, `@prisma/adapter-pg`, and `prisma` at mutually aligned Prisma `7.10.1`; add compatible `pg` and development-only `dotenv` versions.
2. Run `npx prisma init --datasource-provider postgresql --output ../src/generated/prisma`. Keep the exact config filename generated by this CLI invocation, even if it differs from documentation examples.
3. Confirm the generated schema has no domain models; configure the PostgreSQL datasource and Prisma Client generator according to the generated Prisma 7 setup.
4. Attempt the documented `npx prisma generate --allow-no-models`; when Prisma 7.10.1 rejects that flag, use `npx prisma generate`, which successfully generates the model-free client by default.
5. Implement a `server-only` singleton in `src/server/database/client.ts`, using `PrismaPg` and the application database connection configuration.
6. Run `npx prisma db execute --stdin` with `SELECT 1;` supplied on standard input. Do not run migrations, seed/reset/drop commands, or modify Docker configuration.

## Dependencies

- Prerequisite tasks: TASK-00002 (APPROVED; PostgreSQL development infrastructure) and TASK-00008 (APPROVED after user-confirmed PR #10 merge).
- Runtime dependencies: `@prisma/client`, `@prisma/adapter-pg`, and `pg`.
- Development dependencies: `prisma` and `dotenv`.

## Acceptance Criteria

- [x] Prisma Client, adapter, and CLI are installed at aligned Prisma version `7.10.1`; `pg@8.23.1` and `dotenv@18.0.10` are installed.
- [x] `prisma init` used the exact approved command and the CLI-generated `prisma7.config.ts` filename is retained.
- [x] The Prisma schema contains no domain models and passes `prisma validate`.
- [x] Prisma 7.10.1 generates a client for the model-free schema at `src/generated/prisma`; the CLI rejects the documented `--allow-no-models` option, so the supported default invocation was used.
- [x] `src/server/database/client.ts` is server-only, uses `PrismaPg`, and exports a singleton Prisma Client.
- [x] The non-destructive Prisma CLI smoke check executes `SELECT 1;` successfully against local PostgreSQL.
- [x] Typecheck, production build, and targeted Biome checks pass. Generated client files are excluded from Biome; the only remaining full-source findings are the pre-existing sidebar baseline.
- [x] No migration, seed, reset/drop operation, Docker change, or secret is introduced.

## Validation Plan

- [x] `npx prisma -v` — Prisma CLI and client both report `7.10.1`.
- [x] `npx prisma validate` — schema/configuration validation passed.
- [x] `npx prisma generate --allow-no-models` — attempted; the installed CLI rejects the option. `npx prisma generate` passed and generated the model-free client.
- [x] `npx prisma db execute --stdin` with `SELECT 1;` — passed using the documented local Compose development URL supplied only to the command process; no `.env` was read or changed.
- [x] `npx tsc --noEmit` — passed.
- [x] `npm run build` — passed.
- [x] Targeted `npx biome check src/server/database/client.ts prisma7.config.ts package.json biome.json` — passed. Added `!src/generated` to Biome's existing `files.includes`; full `npx biome check src` now reports only the three known TASK-00008 sidebar findings.

## Atomicity and Review Rationale

- **Expected changed files:** Dependency manifests, CLI-generated Prisma configuration/schema/client output, the server database client, and this task record.
- **Primary outcome:** The application has a model-free Prisma 7 PostgreSQL foundation and server-only database client.
- **Why these changes form one reviewable unit:** The aligned packages, Prisma-generated scaffold, and singleton are the smallest coherent setup needed for the approved PostgreSQL foundation and can be validated together.
- **Why related work is excluded:** Domain persistence, schema migrations, seeds, and Docker changes are separate work and explicitly outside the approved scope.

## Risks and Open Questions

- Prisma documentation examples may use different configuration filenames; the implementation must use the filename emitted by the installed CLI.
- The PostgreSQL smoke check requires a reachable service and a valid local development URL. It passed using a process-scoped URL from `.env.example`; no `.env` contents were read or changed.
- The approved `--allow-no-models` generate flag is not accepted by the installed `7.10.1` CLI; generation works without it because empty schemas are allowed by default.
- `npm audit` reports four high-severity findings in the Prisma CLI dependency tree: Effect ReDoS (`effect <=3.22.0`, fixed in `3.22.1`) and mysql2 SQL injection when MySQL uses `NO_BACKSLASH_ESCAPES` (`mysql2 <=3.24.6`, fixed in `3.25.0`). The audit's suggested Prisma fix is a major downgrade to `6.19.3`, conflicting with the approved Prisma 7 decision. Per user direction, no override or downgrade was applied; disclose the advisories for review.
- User direction (2026-12-21): keep Prisma 7.10.1 as approved, do not add npm overrides or downgrade, and disclose the advisories for review.

## Implementation Results

### Changes

- Added exact dependencies: `@prisma/client@7.10.1`, `@prisma/adapter-pg@7.10.1`, `prisma@7.10.1`, `pg@8.23.1`, and development dependency `dotenv@18.0.10`; updated `package.json` and `package-lock.json`.
- Ran the approved `npx prisma init --datasource-provider postgresql --output ../src/generated/prisma`. The CLI emitted `prisma7.config.ts` and `prisma/schema.prisma`, with PostgreSQL and the `prisma-client` generator targeting `../src/generated/prisma`; there are no domain models or migrations.
- Generated the client into `src/generated/prisma` with `npx prisma generate`.
- Added `src/server/database/client.ts` with `import "server-only"`, the documented `PrismaPg({ connectionString })` adapter pattern, a required `DATABASE_URL` check, and a development `globalThis` singleton to avoid duplicate clients during hot reload.
- Added `!src/generated` to Biome's existing `files.includes` so generated Prisma output does not add formatter/import diagnostics; rules remain enabled for authored source.
- Prisma CLI init temporarily added `/src/generated/prisma` to `.gitignore`; that generated ignore rule was removed before final review. `.gitignore` is unchanged in the final task diff, and the generated client is not ignored by the committed rules.
- The CLI also created a placeholder `.env` and Prisma skill-install artifacts (`.claude/skills`, `.windsurf/skills`, `.agents/skills`, and `skills-lock.json`). No local env file existed before init. These scaffold side effects were removed without reading or exposing `.env` contents; no secrets or placeholder credentials remain.

### Validation results

- `npx prisma -v`: `prisma` and `@prisma/client` both `7.10.1`; Node.js `v26.15.1`.
- `npx prisma validate`: passed.
- `npx prisma generate --allow-no-models`: failed because `--allow-no-models` is an unknown option in the installed CLI. `npx prisma generate` passed and generated Prisma Client `7.10.1` at `src/generated/prisma`; no schema models were added.
- `npx tsc --noEmit`: passed.
- `npm run build`: passed.
- Targeted `npx biome check src/server/database/client.ts prisma7.config.ts package.json biome.json`: passed.
- Full `npx biome check src`: non-zero with 2 known `useExhaustiveDependencies` errors and 1 `noDocumentCookie` warning in the existing TASK-00008 sidebar only. `src/generated` is excluded from Biome; generated code and the sidebar were not manually changed.
- Authored-file `git diff --check`: passed. The full staged check reports trailing whitespace emitted only in the generated Prisma client; generated output was retained unchanged.
- Database smoke check: `npx prisma db execute --stdin` with `SELECT 1;` passed against the healthy local PostgreSQL 17 Compose service, using the documented development URL in a process-scoped variable. No `.env` contents were read or changed.
- No migration, seed, reset/drop, Docker command/change, or database write was performed.
- `npm audit` reported four high-severity findings from transitive `effect` and `mysql2` packages. Per user direction, no override or downgrade was applied; the findings are disclosed for PR review.

### Files changed

- `biome.json` (exclude generated Prisma output from Biome processing)
- `package.json`, `package-lock.json`
- `prisma7.config.ts`
- `prisma/schema.prisma`
- `src/generated/prisma/` (generated Prisma Client files; unignored)
- `src/server/database/client.ts`
- `.github/tasks/00009_prisma_postgres_foundation.md`

### Deviations and limitations

- Prisma documentation consulted described `prisma generate --allow-no-models`, but the installed `7.10.1` CLI rejected that flag. The default `npx prisma generate` invocation succeeded for the model-free schema.
- `SELECT 1;` passed using the documented local Compose development URL supplied only to the command process.
- Generated Prisma output is not ignored and must be included in the task branch for a clean checkout to resolve the generated-client import. No clean clone was created during this task.

## Commits

- `1baaccf118a9250847197510b708a56e1e0ae108` — `chore(tasks): mark TASK-00008 approved`
- `d660dc494b6671b8cb6886f48553304223d8366a` — `feat(database): add Prisma 7 PostgreSQL foundation`

## Pull Request

- **URL:** https://github.com/EDnotSheeran/agent-first-saas-starter/pull/12
- **Title:** `TASK-00009: Prisma 7 PostgreSQL Foundation`
- **State:** OPEN (verified against GitHub; not merged)
- **Head commit at opening:** `d660dc494b6671b8cb6886f48553304223d8366a`
- **Checks at initial verification:** Combined status `pending`, with zero commit statuses and zero check runs reported. No CI result is claimed as passed; recheck after the documentation update is pushed.

## Review Feedback and History

Append review requests, corrections, blockers and outcomes. Do not erase historical entries.

| Date | Event | Detail |
|---|---|---|
| 21/12/2026 | PR opened | PR #12 opened against `main` at https://github.com/EDnotSheeran/agent-first-saas-starter/pull/12, title `TASK-00009: Prisma 7 PostgreSQL Foundation`; state verified `OPEN`. The PR description references issue #11 and discloses the four high-severity transitive audit findings, the documented generate-flag mismatch, validation results, and known limitations. |
| 21/12/2026 | Initial CI/check status | GitHub reported combined status `pending`, with 0 commit statuses and 0 check runs at initial verification. No CI checks were reported as passed or failed at that point. |
