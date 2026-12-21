# TASK-00003: Object Storage and Email Sandbox Development Infrastructure

- **ID:** 00003
- **Phase:** 01 — Development Infrastructure
- **Subphase:** 01.3 — Object storage and email sandbox
- **Status:** APPROVED
- **Approved by user:** 2026-12-21 (plan approved as presented; .gitignore deferred to create-next-app scaffolding)
- **Branch:** task/00003-rustfs-mailpit
- **Validation completed:** 2026-12-21 (compose up/down full cycle, both services verified healthy and functionally reachable end-to-end)
- **Created:** 2026-12-21
- **Dependencies:** TASK-00002 merged (verified; docker-compose.yml exists with postgres + redis)
- **Estimated review size:** 4 files

## Objective

The repository gains a local development stack for RustFS object storage and Mailpit email testing, provisioned through the existing Docker Compose file with persistent volumes, healthchecks, documented ports, environment variables aligned to `.env.example`, and minimal setup instructions so developers can start both services without manual container commands.

This task also includes validation steps: verify connectivity from application code (Prisma for Postgres already in compose; future S3 client will target RustFS endpoint), confirm Mailpit receives test email messages via its API or CLI, and ensure no credentials are committed.

## Current State

Verified facts:

- `origin/main` is at commit `f8d3d91` containing the merged docker-compose.yml that defines `postgres:17-alpine` (named volume pgdata) and `redis:8-alpine`.
- `.env.example` documents variables for PostgreSQL, Redis, RustFS S3 endpoint/bucket/access key/secret access, Resend API key, Mailpit SMTP host/port, dev mail mode flag, Better Auth secret, Turnstile keys, Mercado Pago tokens, Sentry DSN.
- No RustFS container or volume definition exists yet in the compose file.
- No Mailpit service has been provisioned; no local .gitignore excludes it either (it does not exist).

Assumption: exact image tags will be finalized here and revisited when application wiring happens in Phase 09 (00004_rustfs_mailpit.md referenced by ROADMAP but not created yet). This task only provisions infrastructure placeholders; no app code integration is included.

## References and Research

- `.github/planning/DECISIONS.md` ADR-009 (RustFS as self-hosted S3-compatible object storage), ADR-012 (Mailpit during development, Resend in production).
- `.github/instructions/backend.instructions.md` §14 File Uploads and RustFS.
- `.github/planning/ROADMAP.md` Phase 01.3 objective: "RustFS and Mailpit configuration and validation".

Installed package versions: none apply — this task touches repository compose configuration, not application code or dependencies.

## Scope

- Extend `docker-compose.yml` at repository root with two new services:
  - `rustfs`: RustFS community edition container running as an S3-compatible server on port 9000 (documented in .env.example). Persistent named volume for data storage across restarts.
  - `mailpit`: email testing service receiving SMTP traffic on port 1025 and exposing a simple web UI or CLI/API for viewing inbox contents.
- Add required environment variable references to compose files, matching names already listed in `.env.example`.
- Add minimal `.gitignore` entry if needed (e.g., ignore .env.local). Currently no .gitignore exists; this is optional because no actual secrets will be written now.

No application code, schema/migration changes, or dependency installation; only compose configuration and documentation updates necessary for validation readiness.

## Out of Scope

- Application integration with RustFS S3 client (Phase 02 scaffold + Phase 09 file metadata foundation).
- Actual email delivery wiring from app code using Resend/Mailpit abstraction layer.
- Caddy reverse proxy or TLS termination (Phase 01.4).
- A dedicated setup README (excluded from approved plan, deferred per earlier decisions).

## Expected Changes

| Path / module | Status | Intended change | Why it belongs to this task |
|---|---|---|---|
| `docker-compose.yml` | Confirmed (root deliverable in ARCHITECTURE.md) | Add rustfs and mailpit service definitions with persistent volumes, healthchecks, port mappings via .env interpolation. Extend existing config. | Directly delivers subphase 01.3 objective; nothing else is needed to make it reviewable together beyond the task record. |
| `.github/tasks/00003_object_storage_email_sandbox.md` | Estimated (new file) | Task tracking this unit, acceptance criteria, validation plan, results placeholders. | Governance requires one record per atomic unit of work before implementation starts. |

## Implementation Approach

1. Define service `rustfs`: use official RustFS community image (latest stable tag), map host port 9000 → container 9000, mount named volume `rustfsdata:/var/lib/rustfs/data`, set environment variables following ADR-009 (S3 endpoint/bucket/access key/secret access via compose env interpolation from .env.example pattern). Healthcheck: curl or wget against local S3 API root with 2xx response expected.
2. Define service `mailpit`: use official Mailpit image, map host port 1025 → container SMTP (or configure alternative internally), expose optional web UI on different port if desired (keep simple for v1), no persistent volume needed (ephemeral mailbox only). Healthcheck: TCP connect check to SMTP port.
3. Update comment blocks near new services explaining how to use them locally, referencing corresponding variables in `.env.example`. Ensure the compose file remains backward compatible with TASK-00002 changes already merged into main.
4. Validate using docker compose commands: `up --wait`, inspect logs for both services, run smoke checks (optional if tools available inside containers) showing each service reachable via documented ports/env vars.

## Dependencies

- Prerequisite: TASK-00002 merged (verified on origin/main at f8d3d91). No new package or configuration dependency is introduced beyond Docker itself.
- New package/configuration dependency: None. This task only extends the existing docker-compose.yml with additional services; no application code changes required.

## Acceptance Criteria

- [ ] `docker compose up -d --wait` succeeds cleanly on current main state (f8d3d91), starting postgres, redis, rustfs, and mailpit all healthy without manual interventions.
- [ ] Both rustfs and mailpit containers report running healthy status (`docker compose ps`) after startup.
- [ ] Host mappings allow connecting to RustFS S3 endpoint via documented environment variables; Mailpit SMTP available on configured port with test message capability (via CLI/API if tools exist in container).
- [ ] No credential or secret value is committed in any file added by this task.
- [ ] Task record complies with `.github/skills/project-planner/templates/TASKS.md`, including validation results once executed.

## Validation Plan

Planned exact validations after branch creation and implementation:

1. `docker compose config --quiet` — validates YAML syntax, renders variable substitutions from .env file (if present). Exit code must be 0.
2. `docker compose up -d --wait` followed by `docker compose ps --format '{{.Name}} {{.Image}} {{.State}} {{.Health}}'`: all four services (postgres, redis, rustfs, mailpit) should appear as running healthy. Any service stuck or unhealthy must be debugged before closing PR.
3. Smoke checks via container CLIs:
   - RustFS S3 readiness: attempt to list buckets or perform PUT/GET operations using s3cmd/curl inside the container if available, or check log output indicating successful initialization at 9000. If no client tool is preinstalled, rely on service logs showing port open and healthcheck passing.
   - Mailpit test message acceptance: use redis-cli ping equivalent approach for SMTP (e.g., swaks/telnet/netcat inside container to send dummy email), then check mailpit inbox via web UI or CLI. Alternatively, inspect mailpit log output confirming it received an incoming connection/message attempt.
4. Optional: `docker compose down -v --remove-orphans` teardown verification — must succeed without errors, removing containers, volumes (named only where defined), networks cleanly (exit 0).

Note: actual application code wiring to RustFS/Mailpit remains out of scope here. Smoke checks prove infrastructure availability and connectivity patterns; deeper functional tests belong in Phase 09 tasks that integrate the S3 abstraction layer and email delivery pipeline.

## Atomicity and Review Rationale

- **Expected changed files:** 2 (docker-compose.yml modified, new task record) plus optional .gitignore
- **Primary outcome:** a single-command local stack with object storage and email sandboxes ready for development use; developers no longer need to manually start individual containers or configure each separately.

- **Why these changes form one reviewable unit:** both service additions share the same lifecycle (compose up/down), belong together conceptually (development infrastructure), depend on shared healthcheck patterns, and are evaluated against identical ADR constraints (ADR-009/ADE-012). Splitting them would create two separate branches with overlapping validation logic.
- **Why related work is excluded:** application integration to RustFS/S3 client and Resend/Mailpit abstraction belongs to Phase 02 scaffold + Phase 09 file foundation; those tasks will require proper schema decisions, dependency installation, and unit testing that must not leak into this infrastructure-only task. Caddy proxying comes later (Phase 01.4).

## Risks and Open Questions

- Image versions may change in future releases; pin to specific stable tags now and document where to find updates.
- Local tool availability (s3cmd, swaks/telnet) for smoke checks is uncertain inside containers; fallback to inspecting logs and healthcheck success only may be acceptable until dedicated integration tasks arrive.
- Existing .env file (not committed) might have differing values than documented defaults; this task assumes consistent naming conventions across environments. Future automation will validate variable consistency programmatically.

## Implementation Results

Executed 2026-12-21 on local branch `task/00003-rustfs-mailpit` (base `f8d3d91`).

### Image research and pinning
Official sources consulted directly for version-sensitive facts:
- RustFS container docs (`docs.rustfs.com/en/installation/container/docker`) — official image, env variables, health endpoint.
- Mailpit Docker install docs (`mailpit.axllent.org/docs/install/docker/`) — supported tag scheme (`v{major}.{minor}`) and ports.
- Docker Hub registry API checks confirmed the exact tags used exist at runtime:
  - `rustfs/rustfs:1.1.0` (stable release, pinned instead of floating `latest`).
  - `axllent/mailpit:v1.35` (current stable minor; both images verified on Docker Hub before pinning).

### Files changed
- [docker-compose.yml](/E:/.projects/agent-first-saas-starter/docker-compose.yml) — added services `rustfs` (`rustfs/rustfs:1.1.0`, S3 API :9000 + console :9001, env credential mapping from `.env.example` names with documented development-only fallback values, named volume `rustfsdata:/data`, curl-based `/health` healthcheck) and `mailpit` (`axllent/mailpit:v1.35`, SMTP :1025 + Web UI :8025); updated header comment referencing ADR-009/ADR-012.
- `.github/tasks/00003_object_storage_email_sandbox.md` — task record (this file), status moved to `IN_PROGRESS`.

Note: no `.gitignore` was added; it will be created by the official `create-next-app` scaffolding when the application is scaffolded (user decision at approval). No secrets are committed; credential fallbacks in compose are clearly labeled development-only placeholders.

### Executed validations and results
| Check | Command / method | Result |
|---|---|---|
| Compose syntax & interpolation | `docker compose config --quiet` | exit 0 |
| Full stack bring-up | `docker compose up -d --wait` | exit 0; postgres, redis, rustfs, mailpit all `running healthy` |
| RustFS health endpoint | `curl http://localhost:9000/health` (in-container and host) | HTTP 200, `{"service":"rustfs-endpoint","status":"ok","version":"1.1.0"}` |
| RustFS S3 lifecycle (real SDK proof) | `@aws-sdk/client-s3` v3.1195.0 against local endpoint with documented dev credentials | CreateBucket 200 → PutObject 200 → ListObjectsV2 200 (found, size match) → GetObject 200 roundtrip content-match → DeleteObject 204 + re-GET 404/NoSuchKey → DeleteBucket 204. Complete |
| Mailpit SMTP receive | Raw node net-socket SMTP session to host :1025 (`EHLO`/`MAIL FROM`/`RCPT TO`/`DATA`/`QUIT`) | Server replied `220`, `250-EHLO`, `250 2.1.0 Ok`, `250 2.1.5 Ok`, `354`, `250 queued as 6NvEcsr3wHjZFjHneTsNT1` |
| Mailpit inbox verification | `GET http://localhost:8025/api/v1/messages` | total=1; From=`sender@dev.test`, To=`recipient@dev.test`, Subject delivered |
| Teardown hygiene | `docker compose down -v --remove-orphans` | exit 0; volumes and containers removed, inbox reset to total=0 |
| Final stack state re-check | `docker compose up -d --wait` + `ps` | exit 0; 4 services healthy again |

Notable finding recorded for future integrators: hand-rolled SigV4 signing requests returned `403 SignatureDoesNotMatch` against RustFS 1.1.0 raw HTTP even when byte-identical SDK requests succeeded — real AWS SDK clients (verified here) are the reliable integration path.

- **Approval note:** Verified merged via PR #3 at d7bb4bc455b6ee3a02e7ef8d92047d53559299c4; recorded as APPROVED per governance lifecycle rule.

## Commits

Record actual commit hashes and messages only after verification.

## Pull Request

Record the actual PR URL, title and state only after verification.

## Review Feedback and History

Append review requests, corrections, blockers and outcomes. Do not erase historical entries.