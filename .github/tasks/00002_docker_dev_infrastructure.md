# TASK-00002: Docker Development Infrastructure for PostgreSQL and Redis

- **ID:** 00002
- **Phase:** 01 — Development Infrastructure
- **Subphase:** 01.2 — PostgreSQL and Redis
- **Status:** APPROVED
- **Approval note:** Verified merged (PR #2) at merge commit c572e9b; recorded as APPROVED per governance lifecycle rule.
- **Branch:** task/00002-docker-dev-infra
- **Created:** 2026-12-21
- **Dependencies:** TASK-00001 (merged; environment variable names established)
- **Estimated review size:** 2 files

## Objective

The repository gains a root-level `docker-compose.yml` that starts PostgreSQL
and Redis as local development services with health checks, persistent named
volumes and documented port mappings, so future application tasks connect to
both backends using the variables already defined in `.env.example`.

## Current State

Verified facts:

- `origin/main` is at merge commit `86092f5` (PR #1 merged); working tree clean
  on a new branch cut from that base.
- Local environment has Docker Desktop with CLI `29.10.2`, Node `v26.15.1`.
- Approved decisions: ADR-004 (PostgreSQL via Prisma 7, no SQLite), ADR-008
  (Redis + BullMQ; ephemeral only), and DATABASE.md section 20 (versioned
  migrations). ARCHITECTURE.md lists `docker-compose.yml` at repository root
  and `docker/postgres`, `docker/redis` directories for future compose assets.
- `.env.example` (TASK-00001) already documents `DATABASE_URL`, `REDIS_URL`.

Assumption: PostgreSQL major version is pinned now (no schema depends on a
specific release yet); it will be re-evaluated when the Prisma 7 scaffold lands
in Phase 02. Redis version pinning follows current stable Docker image tags.

## References and Research

- `.github/planning/DECISIONS.md` ADR-004, ADR-008; `DATABASE.md` §1–§5 and §20.
- `.github/instructions/architecture.instructions.md` §8, §10, §16 (infrastructure boundaries).
- Docker Compose healthcheck semantics verified against the running engine
  (`docker compose version` reports Compose v2) during validation; no external
  dependency is introduced into this task.

Installed package versions: none apply — this task only touches repository
compose configuration, not application code or dependencies.

## Scope

- A single `docker-compose.yml` at the repository root defining two services:
  PostgreSQL (dev, with a persistent named volume) and Redis (dev, no persistent
  volume required for ephemeral use per ADR-008).
- Service-level health checks so dependent containers can gate on readiness.
- A documented way to read/override connection values via `.env` without
  committing real credentials to version control.

## Out of Scope

- RustFS and Mailpit provisioning (Phase 01.3).
- Caddy proxy and internal networking documentation (Phase 01.4).
- Application code, Prisma schema/migrations or any dependency installation
  (Phase 02).
- A local setup README (deferred; excluded from approved plan).

## Expected Changes

| Path / module | Status | Intended change | Why it belongs to this task |
|---|---|---|---|
| `.github/tasks/00002_docker_dev_infrastructure.md` | Confirmed | Task record tracking this unit. | Governance requires one record per atomic unit of work. |
| `docker-compose.yml` | Confirmed (root deliverable in ARCHITECTURE.md) | Dev stack definition: postgres, redis, networks, volumes, healthchecks, `.env` interpolation with safe defaults. | Directly delivers the subphase 01.2 objective; nothing else is needed to make it reviewable together. |

## Implementation Approach

1. Define services `postgres:alpine` and `redis:alpine`, each with an
   explicit buildless pin, a container healthcheck (`pg_isready`,
   `redis-cli ping`) and an internal network so the two can talk without
   publishing Redis ports externally if only web/queue access is needed.
2. Expose host ports only where documented (PostgreSQL 5432, Redis 6379), with
   `${VAR:-default}` interpolation from a `.env` file that stays untracked so
   real values are never committed; defaults match standard dev credentials
   already referenced in `.env.example`.
3. Name the volumes `pgdata` and note they persist across `docker compose down`
   (documented comment) since ADR-008 forbids treating Redis as durable store,
   but PostgreSQL data must survive restarts for meaningful development.

## Dependencies

- Prerequisite: TASK-00001 merged (verified). No new package or configuration
  dependency is introduced by this task beyond Docker itself.

## Acceptance Criteria

- [ ] `docker compose up -d --wait` succeeds on a clean checkout without manual steps.
- [ ] Both containers report healthy status (`docker compose ps`).
- [ ] Host mappings allow connecting PostgreSQL and Redis from localhost with the documented values.
- [ ] No credential or secret value is committed in any file added by this task.
- [ ] Task record complies with `.github/skills/project-planner/templates/TASKS.md`.

## Validation Plan

Executed and passed on this environment:

- [x] `docker compose config --quiet` — exit 0, YAML valid with variable substitution rendered.
- [x] `docker compose up -d --wait` then `docker compose ps` — both containers reached healthy state (postgres via pg_isready, redis via PING) and were `running healthy`.
- [x] Connection smoke checks run against the running stack through container CLIs: `SELECT 1` on PostgreSQL and `PONG` from Redis returned expected results.
- [x] `docker compose down -v --remove-orphans` — containers, named volume `pgdata` and network removed cleanly (exit 0).

Limitations noted in this validation run: smoke checks executed inside the
containers because no host-level psql/redis-cli clients were verified;
connection strings for application code remain to be wired in Phase 02 tasks.

## Commit Plan (proposed)

Not committed until execution is authorized; suggested single conventional
commit: `feat(infra): add docker compose dev stack for postgres and redis`.

## Pull Request

Record the actual PR URL, title and state only after verification.

## Atomicity and Review Rationale

- **Expected changed files:** 2
- **Primary outcome:** a one-command local backend stack is available for every later task.
- **Why these changes form one reviewable unit:** the compose file and its task record are reviewed together against ADR-004/ADR-008 and DATABASE.md constraints; neither makes sense to merge alone (the record documents validation results).
- **Why related work is excluded:** RustFS/Mailpit/Caddy add distinct services with different healthcheck needs and belong to subphases 01.3/01.4; application wiring to these backends belongs to Phase 02 tasks that will also need schema decisions (Prisma 7) fixed in their own approved units.

## Risks and Open Questions

- Host ports 5432/6379 may already be occupied by other local instances; the compose file documents override steps rather than silently failing during this task's validation.
- PostgreSQL major version will be confirmed against Prisma 7 compatibility at Phase 02 scaffold time (task TBD).

## Implementation Results

- Created `docker-compose.yml` at repository root defining `postgres:17-alpine`
  (persistent named volume `pgdata`) and `redis:8-alpine` (no persistent
  storage per ADR-008), both with `healthcheck`, `restart: unless-stopped`,
  port mappings overridable through an untracked local `.env`.
- No application code, schema or dependency change; only compose configuration.
- Branch `task/00002-docker-dev-infra` was created from `origin/main` at
  `86092f5` and is prepared for review; both files staged as a single
  conventional-commit unit with only the four validations above executed.

## Commits

Record actual commit hashes and messages only after verification.

## Pull Request

Record the actual PR URL, title and state only after verification.

## Review Feedback and History

Append review requests, corrections, blockers and outcomes. Do not erase
historical entries.