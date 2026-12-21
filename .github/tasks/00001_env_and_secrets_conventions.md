# TASK-00001: Environment and Secrets Conventions

- **ID:** 00001
- **Phase:** 01 — Development Infrastructure
- **Subphase:** 01.1 — Environment and secrets conventions
- **Status:** APPROVED
- **Approval note:** Verified merged (PR #1) at merge commit 86092f5; recorded as APPROVED per governance lifecycle rule.
- **Branch:** task/00001-env-secrets-conventions
- **Created:** 2026-12-21
- **Dependencies:** None
- **Estimated review size:** 2 files

## Objective

The repository gains a single versioned `.env.example` template at its
root that lists every environment variable planned for local development,
with placeholders only and no real values, plus a documented boundary between
local configuration and secrets — alongside the creation of the `.github/tasks/`
task registry used to track work items.

## Current State

Verified facts:

- Repository root contains governance/documentation only: `CHANGELOG.md`,
  `VERSION` (0.1.0) and `.github/` (planning, agents, instructions, skills,
  workflows).
- No application code exists yet; no `.github/tasks/` directory existed before
  this task.
- Approved decisions in scope: ADR-003 (Next.js App Router, TypeScript Strict),
  ADR-004 (PostgreSQL via Prisma 7), ADR-005 (Better Auth), ADR-008 (Redis +
  BullMQ), ADR-009 (RustFS as S3-compatible storage), ADR-012 (Resend in
  production, Mailpit during development).
- `.github/planning/ARCHITECTURE.md` lists `.env.example` among the planned
  repository root files and mandates secrets only via environment variables or
  secure mechanisms.

Assumption: exact variable names will be finalized here and revisited by the
Phase 02 scaffold when the application is generated.

## References and Research

- `.github/planning/PRD.md` §4.5, §4.10 (email OTP verification, Turnstile),
  §16–§17 (billing and technology stack).
- `.github/planning/DECISIONS.md` ADR-003, ADR-004, ADR-005, ADR-008, ADR-009,
  ADR-012.
- Official documentation: Next.js `docs/app/guides/environment-variables` — env
  files, and the `NEXT_PUBLIC_` prefix for values exposed to the browser;
  everything else stays server-side.

Context7 lookup performed against `/vercel/next.js` for environment variable
configuration conventions. Consulted. No installed package versions apply yet:
the application has not been scaffolded, so all values are documented for
future configuration tasks rather than wired into code.

## Scope

- A versioned `.env.example` at the repository root covering every planned
  environment variable group for local development.
- Placeholder values only; no credential, secret or production value in any
  file added by this task.
- Creation of `.github/tasks/` as the canonical registry for atomic work items
  (subphase 00.3 deliverable applied to the first real execution task).

## Out of Scope

- Docker Compose services, health checks and persistence setup (Phase 01.2).
- RustFS bucket provisioning and Mailpit configuration (Phase 01.3).
- Caddy proxy and operational networking documentation (Phase 01.4).
- Application scaffolding with `npx create-next-app@latest` (Phase 02.1).
- A local setup guide / README (excluded from this approved plan).

## Expected Changes

| Path / module | Status | Intended change | Why it belongs to this task |
|---|---|---|---|
| `.github/tasks/00001_env_and_secrets_conventions.md` | Confirmed | Task record (this file) tracking the work unit and its acceptance criteria. | The governance workflow requires one task record per atomic unit of work before implementation starts. |
| `.env.example` | Confirmed | Versioned environment template documenting every planned variable group with placeholders and a stated server-only vs browser-safe boundary. | Deliverable listed in `.github/planning/ARCHITECTURE.md`; establishes the contract Phase 01.2–02.x depend on. |

## Implementation Approach

1. Group variables by service, matching naming that the future scaffold will
   honor: base app (`NODE_ENV`, `PORT`, `NEXT_PUBLIC_APP_URL`), PostgreSQL
   (`DATABASE_URL` and optional Prisma connection pool tuning), Redis (BullMQ),
   RustFS S3-compatible storage, email delivery (Resend + Mailpit dev override),
   Better Auth (`BETTER_AUTH_SECRET` and provider keys) and Cloudflare Turnstile.
2. Comment every variable with its purpose, whether it must stay server-side or
   may be exposed to the browser via `NEXT_PUBLIC_`, and where it fits in the
   roadmap; mark values strictly as placeholders, never real secrets.
3. Add a header comment documenting that `.env.example` is committed while real
   values live in untracked, gitignored files.

## Dependencies

- Prerequisite: Phase 00 governance documents exist (verified). No new package
  or configuration dependency is introduced by this task.

## Acceptance Criteria

- [ ] A `.env.example` exists at the repository root and is committed with this task.
- [ ] The template contains only placeholders; inspection confirms no real secret, password or API key value appears in it.
- [ ] Every variable group required by approved decisions (ADR-003/004/005/008/009/012 and PRD §4.10) is represented at least once.
- [ ] Browser-safe vs server-only values are explicitly annotated in the template.
- [ ] `.github/tasks/` exists and contains this task record with the correct five-digit ID, phase/subphase metadata and official template structure.

## Validation Plan

- [ ] Review that no file added by this task contains a credential or secret value.
- [ ] Manual review of `.env.example` against ADR-003/004/005/008/009/012 and PRD §4.10 (each covered).
- [ ] Confirm the task record complies with `.github/skills/project-planner/templates/TASKS.md`.

## Atomicity and Review Rationale

- **Expected changed files:** 2
- **Primary outcome:** the repository has a documented, versioned environment contract for all planned local development services.
- **Why these changes form one reviewable unit:** both deliverables are documentation/configuration contracts with no runtime behavior, evaluated together against the same decisions; neither stands alone without the other (the task record describes and validates the template).
- **Why related work is excluded:** Docker Compose files, provisioning scripts and a setup README each introduce distinct operational behavior belonging to subphases 01.2–01.4; application scaffolding belongs to Phase 02.1 and would change dependency/lockfile state that must not be decided outside its own approved task.

## Risks and Open Questions

- Variable names for service groups (notably Prisma pool keys and future billing
  provider variables) may need renaming once the Phase 02 scaffold fixes them;
  this is expected because no code exists yet to enforce naming.
- No secret validation script is included here; that depends on CI secrets
  configured in a later, separately approved task.

## Implementation Results

To be filled after implementation and verification by the executing agent.

## Commits

Record actual commit hashes and messages only after verification.

## Pull Request

Record the actual PR URL, title and state only after verification.

## Review Feedback and History

Append review requests, corrections, blockers and outcomes. Do not erase
historical entries.