# TASK-00011: Node Types Compatibility for Vitest

- **ID:** 00011
- **Phase:** 02 — Application Foundations
- **Subphase:** 02.5 — Database and Test Foundations (Test stack prerequisite)
- **Status:** IN_PROGRESS
- **Branch:** Not created — delivered inside TASK-00010 (`task/00010-vitest-unit-testing-foundation`); this record will transition to `APPROVED` when that PR is merged into `main`.
- **Dependencies:** None (direct dependency-manifest compatibility change)
- **Estimated review size:** 1–2 files

## Objective

Update the `@types/node` development dependency so it satisfies Vitest's officially documented peer range (`^22.0.0 || >=24.0.0`) while keeping the Node.js runtime requirement compatible with existing project services and Next.js 16.5.3.

## Current State

Verified on 22/12/2026:
- Root package manifest declares `@types/node@^20`, which resolves to `20.19.43`.
- Node.js runtime in this environment is `v26.15.1` (also reported during TASK-00009 validation).
- Vitest 5.1.2 — the latest stable Vitest release at proposal time — documents peer requirement `@types/node@^22.0.0 || >=24.0.0`.
- The project already uses packages that are compatible with modern Node runtimes; no code-level change is required, only a type-definition update in development dependencies.

This task isolates the dependency-manifest decision from TASK-00010 so that Vitest installation follows an approved compatibility baseline rather than silently changing production types or relying on `--legacy-peer-deps`.

## Scope

- Update `package.json` devDependency `@types/node` to an officially compatible range.
- Commit the manifest change and let npm resolve the compatible version.
- Run TypeScript typecheck to ensure no consumer regressions introduced by newer type definitions.

## Out of Scope

- Installing Vitest (TASK-00010).
- Application source-code changes.
- Runtime Node.js upgrade decisions beyond confirming current compatibility.
- Lockfile-only edits outside the normal package manifest update.

## Expected Changes

| Path / module | Status | Intended change | Why it belongs to this task |
|---|---|---|---|
| `package.json` | Confirmed | Change `@types/node` version range to satisfy Vitest's documented peer range. | The approved test framework cannot be installed without a compatible types baseline. |
| `package-lock.json` | Estimated | Updated automatically by npm when the manifest changes. | Keeps the lockfile consistent with the new dependency version. |

## Implementation Approach

1. Inspect current TypeScript consumers of Node types (build, server code, generated Prisma client) to confirm no type narrowing would break them after the update.
2. Update `@types/node` in `package.json` using an official LTS-compatible range documented by Vitest. The recommended target is `^24.0.0`, matching the project's current Node 26 runtime and Vitest's supported upper bound.
3. Run `npm install` to refresh the lockfile without forcing legacy peer deps.
4. Run `npx tsc --noEmit` to verify typecheck passes with updated Node definitions.

## Dependencies

- New package version: `@types/node@^24.0.0`. Rationale: aligns development types with Vitest's documented peer requirement and the actual runtime, without downgrading or introducing a separate test stack dependency decision.

## Acceptance Criteria

- [ ] Root manifest declares an `@types/node` range supported by Vitest 5.x (`^22.0.0 || >=24.0.0`).
- [ ] Lockfile reflects the updated version without legacy peer dependencies.
- [ ] TypeScript typecheck passes.
- [ ] No production runtime behavior changes introduced.

## Validation Plan

- [ ] `npm ls @types/node --depth=0` shows the resolved version satisfying Vitest's range.
- [ ] `npx tsc --noEmit` passes.
- [ ] Full Biome check confirms no new lint/format regressions beyond pre-existing known findings.

## Atomicity and Review Rationale

- **Expected changed files:** 2 (manifest + lockfile).
- **Primary outcome:** The project has a Node.js type baseline that allows officially approved Vitest tooling to be installed cleanly.
- **Why these changes form one reviewable unit:** A single dependency-range change and its resolved lockfile is the smallest coherent prerequisite for TASK-00010 and is independently verifiable through TypeScript checks.
- **Why related work is excluded:** Installing Vitest, writing tests, and configuring Vitest are separate outcomes once this baseline exists.

## Risks and Open Questions

- None identified beyond standard type-definition updates; current runtime Node 26 satisfies `>=24` and remains compatible with Next.js 16.5.3.

## Implementation Results (delivered inside TASK-00010)

**Disposition:** this record is superseded — `@types/node` was bumped `^20` → `^24.0.0` together with the Vitest install inside TASK-00010, because a manifest-only change has no meaningful independent review unit once a separate test runner lands in the same cycle. No separate branch or PR exists for this record; final verification (`npx tsc --noEmit` exit 0 on the new baseline) was executed as part of TASK-00010 validation on 22/12/2026. All acceptance criteria were met at that time. Record kept (per ID policy: IDs are never reused or deleted; statuses reflect actual history).

## Commits

Record actual commit hashes and messages only after verification.

## Pull Request

Record the actual PR URL, title and state only after verification.

## Review Feedback and History

Append review requests, corrections, blockers and outcomes. Do not erase historical entries.

| Date | Event | Detail |
|---|---|---|
| 22/12/2026 | Proposed | Proposal created during TASK-00010 dependency research; pending user approval. |