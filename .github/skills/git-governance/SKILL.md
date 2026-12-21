---
name: git-governance
description: Follow this project's branch, commit, pull-request, and task approval workflow. Use whenever planning or coordinating version-control operations.
---

# Git Governance

## Authority
`.github/agents/AGENT-git.agent.md` is the only agent authorized to execute Git or GitHub CLI commands. Other agents must request operations from AGENT-git. The human user retains control of `main`, PR approval, and merge.

## Branch and task lifecycle
- Never implement work directly on `main`.
- Use one branch per approved work unit, not one branch per tiny commit.
- Before a task, inspect working-tree state and safely synchronize with `origin/main` as defined in the Git workflow instructions.
- Do not overwrite, discard, stash, reset, rebase, or otherwise alter unexpected local changes without explicit user authorization.
- Do not start the next task until the previous task's PR has been merged by the user and the user authorizes continuation.

## Commits and PRs
- Use small, coherent commits with Conventional Commit messages.
- Record commit hashes and validation outcomes in the task file.
- Push only the task branch and open a PR targeting `main`.
- PR descriptions must summarize scope, rationale, tests, risks, and known limitations.
- If review requests changes, update the same branch/PR.
- Never approve or merge a PR on behalf of the user.
- Never force-push or delete branches without explicit authorization.

## Task status
Use the task statuses defined by governance: `PENDING`, `IN_PROGRESS`, `REVIEW`, `APPROVED`, and `BLOCKED`. Keep a task in `REVIEW` while its PR awaits review. When the user has approved and merged that PR and authorizes the next task, `AGENT-git` changes the previous task to `APPROVED` at the moment the next task starts.

## Safety
If repository identity, branch, remote, or working-tree state is unexpected, stop and ask. Instructions are process governance, not technical isolation; repository permissions and branch protection should enforce the strongest possible controls.
