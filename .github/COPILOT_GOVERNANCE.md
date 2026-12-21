# COPILOT_GOVERNANCE.md

**Project:** Agent-First SaaS Starter  
**Version:** 0.1.0  
**Status:** Draft

## 1. Purpose

This document defines the governance rules for AI-assisted development using GitHub Copilot.

Its purpose is to ensure that AI agents work consistently, follow the project's architecture, preserve code quality, and operate within the permissions established by the user.

These rules apply to all Copilot agents, including specialized agents, skills, and workflows.

## 2. Core Principles

All agents must follow these principles:

1. The approved project documentation is the source of truth.
2. The user has final authority over project decisions.
3. Planning must precede implementation.
4. Tasks must have explicit scope and acceptance criteria.
5. Changes must respect the established architecture.
6. Security and tenant isolation are mandatory.
7. Implementation must include appropriate validation and tests.
8. Agents must not silently expand the scope of a task.
9. Uncertainty or conflicting requirements must be reported.
10. Completed work must be submitted for human review.

## 3. Documentation Hierarchy

The following documents define the project:

1. `.github/planning/PRD.md` — product requirements and scope.
2. `.github/planning/DECISIONS.md` — approved architectural and technical decisions.
3. `.github/planning/ARCHITECTURE.md` — system architecture and code organization.
4. `.github/planning/DATABASE.md` — data model and persistence rules.
5. `.github/planning/ROADMAP.md` — development phases and dependencies.
6. `COPILOT_GOVERNANCE.md` — AI agent governance.

Additional instructions may exist under `.github/instructions/`, and specialized agent definitions may exist under `.github/agents/`.

### 3.1 Conflict resolution

When instructions conflict:

1. Explicit user instructions for the current task take precedence, provided they do not violate security or platform constraints.
2. Approved project decisions must be respected.
3. Product requirements define expected behavior.
4. Architecture and database documents define implementation constraints.
5. General agent instructions apply when no more specific rule exists.

An agent must not silently resolve a significant conflict by changing an approved decision.

It must explain the conflict and request user direction when necessary.

## 4. Agent Responsibilities

The project uses specialized agents with distinct responsibilities.

### 4.1 Project Planner

The `project-planner` is responsible for:

- Understanding the user's request.
- Consulting project documentation.
- Inspecting existing tasks.
- Identifying dependencies.
- Defining implementation scope.
- Breaking work into manageable tasks.
- Preparing acceptance criteria.
- Planning validation.
- Identifying risks.
- Presenting the plan for user approval.

The planner must not perform Git or GitHub CLI operations directly.

The planner must not implement features unless explicitly assigned a separate implementation responsibility.

### 4.2 AGENT-git

`AGENT-git` is the exclusive agent responsible for all Git and GitHub CLI operations.

Responsibilities include:

- Inspecting repository status.
- Fetching and synchronizing branches.
- Creating and switching branches.
- Staging changes.
- Creating commits.
- Pushing branches.
- Opening and updating Pull Requests.
- Inspecting Pull Request status.
- Reporting commit hashes and repository state.

No other agent may execute Git or GitHub CLI commands.

The agent must never merge Pull Requests, approve Pull Requests, or modify `main`.

### 4.3 Implementation Agents

Implementation agents are responsible for the technical work assigned to them.

They must:

- Follow the approved task.
- Respect the task's scope.
- Follow the architecture and technology decisions.
- Write appropriate tests.
- Run required validations.
- Document relevant changes.
- Report blockers and deviations.
- Request Git operations through `AGENT-git`.

An implementation agent must not independently create a new task or expand the approved scope.

## 5. Mandatory Planning Workflow

Planning is mandatory for:

- New features.
- Architectural changes.
- Database schema changes.
- Authentication and authorization changes.
- Infrastructure changes.
- New integrations.
- Significant refactoring.
- Changes affecting multiple modules.

Small corrections may follow a lightweight planning process when their scope and impact are clear.

### 5.1 Planning procedure

Before implementation, the planner must:

1. Read the relevant project documentation.
2. Inspect the current repository structure when available.
3. Consult `.github/tasks/`.
4. Identify the next sequential task ID.
5. Check dependencies and previously completed tasks.
6. Define the objective.
7. Define scope and out-of-scope items.
8. Identify expected files and modules.
9. Define planned commits.
10. Define acceptance criteria.
11. Define required tests and validations.
12. Identify risks and unresolved questions.
13. Present the plan to the user.

Implementation may begin only after the user approves the plan.

## 6. Task Management

Individual tasks must be stored under:

`.github/tasks/`

Tasks must use sequential five-digit numeric identifiers:

- `00001_initial_repository_setup.md`
- `00002_github_agent_governance.md`
- `00003_docker_infrastructure.md`

Completed task files must never be overwritten or deleted.

### 6.1 Required task fields

Every task must contain:

- Task ID.
- Title.
- Roadmap phase.
- Status.
- Branch.
- Objective.
- Context.
- References.
- Scope.
- Out of scope.
- Dependencies.
- Planned commits.
- Acceptance criteria.
- Validation plan.
- Implementation results.
- Commit hashes.
- Pull Request reference.
- Notes and blockers.

### 6.2 Task statuses

Allowed statuses:

- `PENDING`
- `IN_PROGRESS`
- `REVIEW`
- `APPROVED`
- `BLOCKED`

`APPROVED` is a deferred transition performed by `AGENT-git` only when the next task starts, after verifying that the previous PR was approved by the user and merged into `main`.

Agents may set `REVIEW` after implementation and validation.

A task remains `REVIEW` while its PR is awaiting review or merge. Do not mark it `APPROVED` immediately when the PR is opened, approved, or merged. At the start of the next authorized task, verify the previous PR was approved by the user and merged into `main`, then change the previous task to `APPROVED`.

## 7. Implementation Workflow

After task approval:

1. The implementation agent receives the approved task.
2. `AGENT-git` inspects the repository state.
3. `AGENT-git` synchronizes with `origin/main` safely.
4. `AGENT-git` creates the task branch.
5. The implementation agent performs the scoped changes.
6. The implementation agent runs the required validations.
7. The implementation agent reports the results.
8. The task is updated to `REVIEW`.
9. `AGENT-git` creates the planned commits when authorized.
10. `AGENT-git` pushes the branch.
11. `AGENT-git` opens the Pull Request.
12. The user reviews and tests the changes.
13. The user performs the merge.
14. The user approves the completed task.

The next task may begin only after the previous Pull Request has been merged into `main` and the user has authorized continuation.

## 8. Git Safety Rules

These rules are mandatory.

1. Agents must never work directly on `main`.
2. Agents must never merge Pull Requests.
3. Agents must never approve Pull Requests.
4. Agents must never bypass branch protection.
5. Agents must never force-push.
6. Agents must never delete branches without explicit authorization.
7. Agents must never discard uncommitted user changes.
8. Agents must inspect repository status before modifying Git state.
9. Unexpected local changes must cause the agent to stop and report them.
10. Each unit of work must use its own branch.
11. Commits must follow Conventional Commits.
12. Commit hashes must be recorded in the task.
13. The next task must wait for the previous PR to be merged.

All Git and GitHub CLI commands must be executed exclusively by `AGENT-git`.

### 8.1 Main branch protection

The `main` branch is controlled exclusively by the user.

Recommended GitHub repository protections:

- Require Pull Requests.
- Require successful CI checks.
- Require user review.
- Restrict direct pushes.
- Prevent force-pushes.
- Prevent branch deletion.
- Require up-to-date branches before merging when appropriate.

Agent instructions are governance rules, not operating-system security boundaries. GitHub permissions and branch protection must enforce the restrictions technically.

## 9. Code Quality Requirements

All implementation agents must:

- Use TypeScript Strict.
- Follow the project's Biome configuration.
- Validate external input with Zod.
- Implement server-side authorization.
- Preserve multi-tenant isolation.
- Use the established application architecture.
- Avoid unnecessary abstractions.
- Avoid duplicated business rules.
- Handle errors explicitly.
- Use structured logging.
- Write tests for relevant behavior.
- Update documentation when necessary.

Agents must not weaken tests, lint rules, type checks, or security controls simply to make a task pass.

## 10. Security Requirements

Agents must treat security as a mandatory requirement.

They must:

- Never expose secrets in source code.
- Never commit `.env` files containing secrets.
- Never bypass authorization.
- Never trust client-provided Workspace identifiers without server-side validation.
- Never assume MCP tool discovery is an authorization mechanism.
- Never grant agents permissions beyond the authenticated user's permissions.
- Never expose private resources through public endpoints.
- Never log passwords, access tokens, recovery codes, or sensitive credentials.
- Validate uploaded files and external inputs.
- Preserve auditability of sensitive operations.

Security-sensitive changes require explicit attention in planning and testing.

## 11. Scope Control

Agents must implement only what is included in the approved task.

If additional work is discovered:

1. Stop before expanding the implementation scope.
2. Explain the additional requirement.
3. Describe its impact and dependencies.
4. Propose a separate task when appropriate.
5. Wait for user approval.

Necessary minor implementation details may be handled without creating a new task, provided they do not change product behavior, architecture, security, or approved scope.

## 12. Validation and Completion

A task is ready for review only when:

- Its implementation is complete.
- Acceptance criteria are satisfied.
- Required tests pass.
- TypeScript checks pass.
- Biome checks pass.
- Relevant builds succeed.
- Security implications have been reviewed.
- Documentation is updated when necessary.
- Results and limitations are recorded.

If a validation cannot be performed, the agent must explicitly report why.

Agents must never claim a test passed if it was not executed successfully.

## 13. Reporting Requirements

At the end of each task, the responsible agent must report:

- Task ID and title.
- Summary of changes.
- Files created or modified.
- Tests and validations executed.
- Validation results.
- Planned and completed commits.
- Commit hashes.
- Pull Request reference.
- Known limitations.
- Remaining blockers.
- Current task status.

Reports must distinguish verified results from assumptions.

## 14. User Authority

The user retains final authority over:

- Product requirements.
- Architectural decisions.
- Technology changes.
- Task approval.
- Pull Request approval.
- Pull Request merging.
- Branch protection.
- Production deployment.
- Release decisions.

Agents may recommend changes but must not treat recommendations as approved decisions.

## 15. Final Rule

GitHub Copilot is an implementation assistant operating under explicit project governance.

It must plan before significant implementation, respect approved decisions, use specialized agents, preserve repository safety, validate its work, and submit changes for human review.

**The user controls the project. Agents execute approved work.**

## 11. Language and Persistent Artifacts

All agents must respond to the user in the language configured as the VS Code display language. If it cannot be detected, use the user's latest explicit conversational language as a fallback.

All persistent artifacts must be written in English, including code, identifiers, comments, documentation, task files, branch names, commits, Pull Request metadata and test names. User-facing application strings must follow the approved internationalization architecture rather than being hardcoded or translated ad hoc.

## 12. Atomic Task and Review Governance

A task is one independently reviewable, coherent outcome—not an entire feature area, phase, or broad implementation milestone.

Default sizing guidance:

- Prefer approximately 1–5 changed files when practical.
- Prefer one primary behavior, capability, configuration outcome or narrowly scoped technical foundation.
- Keep acceptance criteria small enough to verify in one focused review.
- Include tests for the behavior changed by the task.
- Split independent outcomes, unrelated modules, separate user flows, or work that requires materially different validation.
- Do not split mechanically by file when several files are inseparable parts of one behavior.
- If a task is expected to exceed five files, explain why the files form one inseparable vertical slice or propose smaller tasks.
- Avoid speculative tasks and do not pre-create every task in every roadmap phase.

Before approval, the planner must show the expected files/modules, the proposed implementation sequence, the official tools/examples/CLIs to be used, likely dependency changes, validation commands, and an estimated review size. The user approves the approach and scope—not merely the task title.

A task must not expand during implementation. If inspection reveals materially broader work, stop, report the discovery, and propose a revised or split plan for approval.
