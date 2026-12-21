---
applyTo: "**/*"
---

# Versioning and Release Governance

## Sources of truth
Follow `.github/planning/PRD.md`, `.github/planning/DECISIONS.md`, `.github/planning/ROADMAP.md`, `COPILOT_GOVERNANCE.md`, this instruction, and the active task. The human user is the final authority for releases.

## Semantic Versioning
Use Semantic Versioning `MAJOR.MINOR.PATCH`:
- `MAJOR`: incompatible public behavior, API, data contract, or migration changes.
- `MINOR`: backward-compatible functionality.
- `PATCH`: backward-compatible fixes and maintenance.

While the product is pre-1.0.0, use `0.MINOR.PATCH`; treat breaking changes as requiring an explicit versioning decision and document them. Do not infer a release version solely from the number of merged tasks.

## Version source
- The root `VERSION` file is the canonical human-readable project version.
- Git tags use the exact `v` prefix, e.g. `v0.2.0`, and must match `VERSION` at the release commit.
- Do not change `VERSION` on every feature commit. Update it only in an approved release-preparation change.
- Do not invent package versions or force all dependencies to match the product version.

## Changelog
- Maintain `CHANGELOG.md` using Keep a Changelog categories: Added, Changed, Deprecated, Removed, Fixed, Security.
- Add user-meaningful changes under `[Unreleased]` as work is merged to `main`.
- Do not list internal commits as product changes unless they materially affect users, operators, contributors, or the project template.
- Before a release, move the relevant Unreleased entries under a dated version heading and leave a fresh `[Unreleased]` section.
- Do not claim a fix, feature, migration, or validation that has not been completed.

## Release lifecycle
1. Release Manager reviews merged changes since the previous release and proposes a version based on SemVer.
2. Release Manager prepares the changelog and version update in a dedicated task/branch and presents the plan.
3. User explicitly approves the release plan and version.
4. AGENT-git alone performs Git/GitHub CLI operations: branch, commits, push, tag, and release publication as authorized.
5. QA validates the release candidate and required CI checks pass.
6. The user reviews and authorizes the final release/tag publication.
7. The tag must point to the approved commit on `main`; never tag an unmerged feature branch.
8. GitHub Release notes must accurately reflect the changelog and actual changes.

## Safety
- Never publish a release, create/push a tag, or change the canonical version without explicit user authorization.
- Never overwrite or move an existing release tag.
- Never force-push tags.
- Never delete or rewrite published releases/tags without explicit user authorization.
- Do not merge PRs or approve tasks. The user controls merge and release approval.
- If the previous release/tag, repository state, or version is ambiguous, stop and ask.
