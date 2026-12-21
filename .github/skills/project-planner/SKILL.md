---
name: project-planner
description: Plan and decompose product and engineering work into small, independently reviewable tasks. Use before new features, infrastructure, integrations, architecture, database changes, or significant refactoring.
---

# Project Planner Skill

## Purpose

Turn a user request and the approved roadmap into a clear technical proposal and a sequence of small tasks. The user must understand the expected changes and implementation method before approving work.

This skill is for planning only. Do not implement code and do not perform Git/GitHub CLI operations.

## Required Reading

Read the relevant project sources before planning:

- `.github/planning/PRD.md`
- `.github/planning/DECISIONS.md`
- `.github/planning/ARCHITECTURE.md`
- `.github/planning/DATABASE.md`
- `.github/planning/ROADMAP.md`
- `.github/COPILOT_GOVERNANCE.md`
- `.github/agents/project-planner.agent.md`
- `.github/agents/AGENT-git.agent.md` when task/branch/PR state is relevant
- Relevant instructions, skills, agents and records in `.github/tasks/`

Do not assume the files listed in the roadmap are still missing. Inspect the repository.

## Language Policy

Respond conversationally in the VS Code display language. If unavailable, fall back to the user's latest explicit conversational language.

Write all persistent artifacts in English, including task records, documentation, comments, code, filenames, branches, commits and PR metadata. Application UI text must use the approved localization system.

## Research Before Design

For framework, library, API, component or integration work:

1. Identify the package and installed version from the repository.
2. Inspect existing dependencies and implementation.
3. Consult Context7 MCP when available; resolve the exact library and version, then retrieve relevant documentation.
4. Consult official documentation and examples.
5. Inspect official CLI generators, starters, templates and component registries.
6. Record the source and pattern selected in the plan.
7. If Context7 cannot be used, say so and consult official documentation directly.

Never invent a Context7 lookup, official source, API, CLI option or validation result.

### Prefer official scaffolding

For a new Next.js application, the default trusted initialization method is the official `create-next-app` CLI (`npx create-next-app@latest`) with options aligned to approved project decisions. Do not manually construct the initial project tree or install core framework tooling package by package when the official scaffolder provides it.

The plan must show the intended command/options and distinguish generated baseline configuration from later project-specific adjustments. If an existing app is present, inspect it; do not scaffold over it.

### Prefer official component examples

For Shadcn UI and other selected libraries, look for the official example before writing custom code.

For a Shadcn feature such as a theme toggle or light/dark/system theme:
- Consult the official Shadcn Dark Mode example and any linked installation guidance.
- Verify installed versions and dependencies.
- Reuse the documented provider, toggle and theme configuration.
- Copy the example with minimal changes if it already meets requirements.
- Adapt only for existing architecture, localization, accessibility or styling.
- List the exact adaptations in the plan.
- Do not build a new theme system from scratch when the official example is sufficient.

This reuse-first rule applies to dialogs, dropdowns, forms, tables, command menus and other components as well.

## Atomic Task Design

A task is a small, coherent result that can be reviewed and validated independently.

### Sizing guidance

- Target approximately 1–5 changed files where practical.
- Aim for one primary behavior or one narrowly scoped technical outcome.
- Include the tests necessary for that outcome.
- Keep one task's PR understandable without requiring reviewers to understand unrelated features.
- Split tasks that combine independent flows, modules, integrations or validation concerns.
- Do not split inseparable vertical slices merely to satisfy a file count.
- If more than five files are expected, explain why the change is cohesive; otherwise split it.
- Do not create tasks whose only purpose is an arbitrary single-file change if that creates unnecessary overhead.
- Do not combine cleanup, refactoring or unrelated improvements with a feature unless necessary for its correctness.

### Task boundary test

Before presenting a task, ask:
1. Can its outcome be described in one sentence?
2. Can its acceptance criteria be verified independently?
3. Can a reviewer understand the diff without reviewing unrelated work?
4. Are all included files necessary for the same outcome?
5. Can related but independent work be deferred to another task?

If any answer indicates broad scope, split the proposal.

## Mandatory Plan Preview

Every formal task proposal must show:

- **ID and title**
- **Objective**
- **Roadmap phase/subphase**
- **Current state inspected**
- **Expected changes**: likely file/module path, purpose of the change, and `confirmed` or `estimated` status
- **Implementation method**: ordered steps and exact official CLI/generator/example to use
- **Reuse**: existing project code or official sample to copy/adapt
- **Research**: documentation consulted, library versions and Context7 status
- **Dependencies**: packages or configuration changes, with rationale
- **Out of scope**
- **Acceptance criteria**
- **Validation plan**: exact test/typecheck/lint/build/manual checks
- **Review size**: expected changed-file count and atomicity rationale
- **Risks, assumptions and open questions**

The technical approach must be specific enough for the user to distinguish a reliable official workflow from manual improvisation. For example:

Good: "Run `npx create-next-app@latest` with the approved App Router, TypeScript and Tailwind options; verify the generated app builds; then apply only project-specific configuration."

Insufficient: "Create the Next.js application."

Good: "Use the official Shadcn Dark Mode example as the baseline; inspect the installed `next-themes` and Shadcn setup; copy the provider/toggle pattern and adapt only the import paths and localized labels."

Insufficient: "Implement dark mode."

## Task ID Rules

Use a global sequential ID consisting of exactly five digits:

- `00001`
- `00002`
- `00003`

Filename: `.github/tasks/00001_short_description.md`

Heading: `# TASK-00001: Task Title`

The ID is independent of roadmap phase/subphase. Phase is metadata, never part of the ID.

To allocate an ID:
1. Inspect all task records in `.github/tasks/`.
2. Parse existing five-digit IDs from filenames and task headings.
3. Confirm there are no duplicates or malformed conflicting IDs.
4. Select the maximum existing ID plus one.
5. Never reuse, renumber or alter historical IDs.
6. Do not reserve IDs for tasks that have not been approved for creation.

If the task history cannot be inspected or numbering conflicts exist, stop and ask rather than guessing.

## Incremental Planning

Do not generate all tasks for all roadmap phases in advance. Plan only the next useful work based on actual repository state, approved roadmap, completed and merged tasks, explicit dependencies and the user's next objective.

A roadmap subphase can contain multiple tasks. A subphase is not an instruction to implement everything in one PR.

## Approval and Change Control

Present the plan and wait for explicit approval. A request to explain, review or revise a plan is not approval.

If implementation reveals a materially different approach, unexpected files, a larger scope or a new dependency:
- Stop before expanding the task.
- Explain what was discovered.
- Show the revised expected changes and review size.
- Ask for approval.

Never silently expand an approved task.


## Task Status Lifecycle

Apply this exact lifecycle to task Markdown records:

1. Create every new task with `PENDING`.
2. Change it to `IN_PROGRESS` when implementation actually begins.
3. Change it to `REVIEW` when implementation and planned validations are complete; the PR is opened while the task is `REVIEW`.
4. Keep it `REVIEW` until the user has approved the PR and merged it into `main`.
5. Do not change the just-reviewed task to `APPROVED` immediately after its PR approval or merge. When the user authorizes the next task and that next task is about to start, delegate to `AGENT-git` to verify the previous PR approval and merge, then update the previous task record to `APPROVED` before beginning implementation of the new task.
6. If the previous PR is approved but not merged, or the approval cannot be verified, do not start the next task and do not set `APPROVED`; report the blocker.

The new task remains `PENDING` until its implementation starts, then becomes `IN_PROGRESS`. The Project item for the previous task should be `Done` after verified merge; this Project status does not replace the deferred Markdown transition.