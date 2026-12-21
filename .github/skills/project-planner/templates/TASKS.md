# TASK-00000: Task Title

- **ID:** 00000
- **Phase:** 00 — Phase name
- **Subphase:** 00.1 — Subphase name
- **Status:** PENDING
- **Branch:** Not created
- **Created:** YYYY-MM-DD
- **Dependencies:** None / TASK-00000
- **Estimated review size:** 1–5 files

## Objective

Describe one observable result in one or two sentences.

## Current State

Describe what was inspected, what already exists, and the relevant versions. Separate verified facts from assumptions.

## References and Research

- `.github/planning/PRD.md` — relevant requirement.
- `.github/planning/DECISIONS.md` — relevant approved decision.
- Official documentation/example:
- Context7: consulted / unavailable / not applicable.
- Installed package versions:

## Scope

- Included outcome 1.
- Included outcome 2, if inseparable from the same outcome.

## Out of Scope

- Related independent behavior intentionally deferred.
- Cleanup or refactoring not required for this task.

## Expected Changes

| Path / module  | Status                | Intended change     | Why it belongs to this task             |
| -------------- | --------------------- | ------------------- | --------------------------------------- |
| `path/to/file` | Confirmed / Estimated | Describe the change | Explain its relationship to the outcome |

## Implementation Approach

1. State the exact CLI, generator, official example or existing implementation to reuse.
2. Describe the implementation sequence.
3. Identify project-specific adaptations and why they are needed.
4. State any expected dependency/configuration change and its rationale.

## Dependencies

- Prerequisite task/decision and verified status.
- New package/configuration dependency, or `None`.

## Acceptance Criteria

- [ ] Observable criterion.
- [ ] Relevant behavior works.
- [ ] Security, accessibility, localization or tenant-isolation criteria where applicable.

## Validation Plan

- [ ] Exact test command(s).
- [ ] Typecheck command.
- [ ] Lint command.
- [ ] Build/migration/manual check when applicable.

## Atomicity and Review Rationale

- **Expected changed files:** N
- **Primary outcome:** one sentence.
- **Why these changes form one reviewable unit:**
- **Why related work is excluded:**

## Risks and Open Questions

- Risk, assumption or `None`.

## Implementation Results

Do not fill this section before implementation. Record actual files changed, deviations, and verified results.

## Commits

Record actual commit hashes and messages only after verification.

## Pull Request

Record the actual PR URL, title and state only after verification.

## Review Feedback and History

Append review requests, corrections, blockers and outcomes. Do not erase historical entries.

## Status Lifecycle

- `PENDING`: task record created; implementation has not started.
- `IN_PROGRESS`: implementation has started.
- `REVIEW`: implementation and planned validation are complete; PR is open and awaiting the user's review/approval and merge.
- `APPROVED`: set by `AGENT-git` only when the next authorized task starts, after verifying the previous PR was approved by the user and merged into `main`.
- `BLOCKED`: progress is stopped by a documented blocker.

Do not set `APPROVED` during the task's own PR cycle.
