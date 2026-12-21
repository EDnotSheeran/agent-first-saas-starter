---
applyTo: \*\*/\*
---

# Git Workflow Instructions

These instructions define the mandatory Git and GitHub workflow for
every AI agent working in this repository.

They complement `COPILOT_GOVERNANCE.md`, `.github/planning/ROADMAP.md`, and
`.github/agents/AGENT-git.agent.md`.

## 1. Exclusive Git Operator

`.github/agents/AGENT-git.agent.md` is the only agent authorized to
execute Git or GitHub CLI commands.

All other agents must delegate every Git or GitHub CLI operation to
`AGENT-git`.

This includes read-only commands such as:

-   `git status`
-   `git log`
-   `git diff`
-   `git branch`
-   `git fetch`
-   `gh pr view`
-   `gh pr status`

Do not run Git or GitHub CLI commands directly, even for inspection.

Use the project's supported agent handoff mechanism to request Git
operations from `AGENT-git`.

## 2. Main Branch Is User-Controlled

The `main` branch is exclusively controlled by the user.

Agents must never:

-   Work directly on `main`.
-   Commit on `main`.
-   Push to `main`.
-   Merge a Pull Request.
-   Approve a Pull Request.
-   Enable auto-merge.
-   Bypass branch protection.
-   Rewrite or reset `main`.
-   Delete `main`.

Agents may inspect remote and local repository information only through
`AGENT-git`.

The user is responsible for reviewing, approving, and merging Pull
Requests.

## 3. One Branch per Work Unit

Each approved task or coherent unit of work must have its own branch.

Examples:

-   `chore/initial-repository-setup`
-   `chore/docker-infrastructure`
-   `feat/authentication`
-   `feat/workspaces`
-   `feat/mcp-server`
-   `fix/session-revocation`
-   `docs/agent-governance`

Do not create a separate branch for every small commit.

Do not combine unrelated tasks in the same branch.

The branch name must be recorded in the corresponding task file under
`.github/tasks/`.

## 4. Mandatory Pre-Task Synchronization

Before every new task:

1.  The task must have explicit user approval.
2.  `AGENT-git` must inspect the repository root, current branch, staged
    and unstaged changes, and untracked files.
3.  Unexpected local changes must be preserved.
4.  `AGENT-git` must fetch remote references.
5.  The intended base and its relationship to `origin/main` must be
    inspected.
6.  The task branch must be created or synchronized safely from the
    appropriate latest `origin/main` state.
7.  The operation must not overwrite local or remote user work.

The user requires synchronization with `origin/main` before starting
each task.

Do not run `git pull` blindly. Do not reset local `main` to the remote.
Do not use destructive commands to force synchronization.

If the repository is dirty, diverged, or otherwise unsafe to
synchronize, stop and ask the user how to proceed.

## 5. Protect Local Work

No agent may discard or overwrite user changes.

Never use the following as an automatic recovery shortcut:

-   `git reset --hard`
-   `git clean`
-   Forced branch switching that overwrites changes.
-   Force-push.
-   Unrequested stash or stash deletion.
-   Deleting or recreating an existing task branch.

Unexpected staged, unstaged, or untracked changes must be reported.

Do not assume generated files, temporary files, or untracked files are
disposable.

## 6. Commit Rules

Commits must be small, logical, and cohesive.

Use Conventional Commits:

-   `feat(scope): description`
-   `fix(scope): description`
-   `chore(scope): description`
-   `docs(scope): description`
-   `refactor(scope): description`
-   `test(scope): description`
-   `build(scope): description`
-   `ci(scope): description`

Only `AGENT-git` may execute commit commands.

Before committing, it must:

1.  Verify the active task and its authorization.
2.  Confirm the current branch is the task branch.
3.  Review the changed files.
4.  Review the staged diff.
5.  Ensure unrelated files are not included.
6.  Check for secrets and sensitive local configuration.
7.  Use an accurate Conventional Commit message.

Record actual commit hashes and messages in the task file.

Never invent commit hashes or report a commit that was not verified.

## 7. Push Rules

Only `AGENT-git` may push.

Push only the authorized task branch.

Before pushing:

-   Confirm the branch name.
-   Confirm the remote destination.
-   Inspect outgoing commits.
-   Confirm no secrets or unrelated changes are included.
-   Confirm the destination is not `main`.

Never force-push.

If the remote branch has changed or the push is rejected, inspect the
divergence and report it. Do not overwrite remote history.

## 8. Pull Request Rules

After the authorized task changes have been committed and pushed:

1.  Check whether a Pull Request already exists for the task branch.
2.  Update the existing PR when appropriate instead of creating a
    duplicate.
3.  Otherwise, open a PR targeting `main`.
4.  Include the task ID.
5.  Summarize the implementation.
6.  List validations actually executed.
7.  Identify skipped checks and reasons.
8.  Document known limitations and remaining work.
9.  Link the task record when supported.

Only `AGENT-git` may create or update Pull Requests.

Agents must not merge or approve PRs.

## 9. Review and Corrections

The user reviews and tests each Pull Request.

If changes are requested:

-   Continue on the same task branch.
-   Do not create a new branch for the same task unless the user
    explicitly authorizes it.
-   Coordinate implementation corrections with the responsible
    implementation agent.
-   Commit and push the corrections through `AGENT-git`.
-   Update the existing Pull Request.
-   Report the changes.

If a PR is closed without being merged, stop and ask the user for
direction.

Do not assume an approved review means the PR has been merged.

## 10. Sequential Task Gate

The default development workflow is sequential.

The next task may start only after:

1.  The previous task's PR is actually merged into `main`.
2.  The task record reflects the verified outcome.
3.  The user approved the previous PR and it has been merged into `main`.
4.  The user has authorized continuation.
5.  At the start of the next task, `AGENT-git` changes the previous task Markdown status from `REVIEW` to `APPROVED` and records the verified approval/merge.

An open, pending, blocked, or closed-without-merge PR prevents the next
task from starting.

Do not infer authorization to continue from earlier instructions or
approvals.

## 11. Task Records

Every task must have a record under `.github/tasks/`.

Task files use sequential numeric IDs, for example:

-   `.github/tasks/00001_initial_repository_setup.md`
-   `.github/tasks/00002_github_agent_governance.md`

Each task record must track:

-   Task ID and title.
-   Phase.
-   Status.
-   Branch.
-   Objective and scope.
-   Dependencies.
-   Planned commits.
-   Acceptance criteria.
-   Validation results.
-   Actual commit hashes.
-   Pull Request reference.
-   Review feedback.
-   Merge status.
-   Notes and blockers.

Never overwrite or delete completed task records.

The agent must not mark the active task `APPROVED` during implementation or PR review. When the next task is authorized to start, `AGENT-git` must verify the previous PR was approved by the user and merged into `main`, then update the previous task record to `APPROVED`.

## 12. Required Task Statuses

Use only:

-   `PENDING`
-   `IN_PROGRESS`
-   `REVIEW`
-   `APPROVED`
-   `BLOCKED`

Rules:

-   New tasks start as `PENDING`.
-   `IN_PROGRESS` requires user approval and satisfied dependencies.
-   `REVIEW` means implementation and planned validation are complete
    and ready for human review.
-   `APPROVED` is set by `AGENT-git` only at the start of the next authorized task, after verifying user PR approval and merge of the previous task.
-   `BLOCKED` is used when a dependency, decision, permission, or
    environment prevents safe progress.

Opening a PR never authorizes `APPROVED`. PR approval and merge are prerequisites, but the agent applies `APPROVED` only when the next task actually starts.

## 13. GitHub Repository Protections

The repository should enforce the workflow technically, not only through
agent instructions.

Recommended protections for `main` include:

-   Require Pull Requests.
-   Require successful CI checks.
-   Require user review.
-   Restrict direct pushes.
-   Prevent force-pushes.
-   Prevent branch deletion.
-   Require up-to-date branches before merging when appropriate.
-   Limit administrative bypass permissions.

Agent instructions are not an operating-system or GitHub permission
boundary. Configure repository permissions and branch protection
accordingly.

Do not change repository settings unless the user explicitly requests
and authorizes the change.

## 14. Failure and Stop Conditions

Stop Git workflow operations and report the issue when:

-   The current branch is unexpected.
-   The working tree contains unexpected changes.
-   The task has not been approved.
-   Prerequisite tasks have not been merged.
-   The local and remote branches have diverged.
-   A branch or PR belongs to another task.
-   Required permissions are unavailable.
-   A command could overwrite user work.
-   The requested action violates these rules or branch protection.

Do not improvise destructive recovery steps.

Report what was observed, what was not changed, why the workflow
stopped, and what decision is needed.

## 15. Final Rule

Every AI agent must follow this workflow.

All Git and GitHub CLI operations go through `AGENT-git`. All task work
stays on its own branch. The `main` branch remains under the user's
control. Pull Requests are reviewed and merged by the user. The next
task waits for the previous task's merge and explicit authorization.

**No agent may bypass this workflow for convenience or speed.**


## Five-Digit Task IDs

Task records use a global, sequential, zero-padded five-digit identifier:
- `.github/tasks/00001_short_description.md`
- PR title/body and task heading reference `TASK-00001`.

The ID is independent of roadmap phase. Never renumber or reuse an existing ID. The Project Planner allocates the next ID only after inspecting the complete task history.


## GitHub Issues and Projects

The existing task board is **Agent-First Saas Starter**: https://github.com/users/EDnotSheeran/projects/1 (owner `EDnotSheeran`, Project #1). Never create a replacement Project.

- Every approved task gets exactly one GitHub Issue and one Project item.
- Do not create Issues/Project items for unapproved plans.
- `.github/tasks/` stores the full technical specification; the Issue is the canonical Project item.
- `AGENT-git` alone creates/updates Issues, adds them to the Project, and synchronizes Project status.
- Inspect existing Issues/items by the five-digit task ID before creating anything. Reuse matching records; never duplicate.
- Inspect actual Project fields and status options before editing. Do not modify the Project schema or settings without explicit authorization.
- Set `In Progress` when implementation starts, `In Review` when the PR is open, `Blocked` for a verified blocker, and `Done` only after merge is verified. Adapt to existing option labels without changing the schema.
- Check `gh auth status`; GitHub Projects requires the `project` scope. If missing, ask the user to run `gh auth refresh -s project`.
- Follow `.github/GITHUB_PROJECTS.md` for exact commands, mappings, idempotency, and stop conditions.
