# ROADMAP.md

**Project:** Agent-First SaaS Starter\
**Version:** 0.1.0\
**Status:** Approved

## 1. Purpose

This document defines the development roadmap for the Agent-First SaaS
Starter.

The roadmap organizes development into sequential phases, with explicit
dependencies, deliverables, and completion criteria.

Its objectives are to:

-   Turn the PRD requirements into implementable stages.
-   Establish a coherent development order.
-   Prevent features from being implemented before their dependencies.
-   Facilitate task planning by Copilot.
-   Make progress easier to track.
-   Keep deliveries small, testable, and reviewable.

The roadmap represents the planned project sequence. It does not replace
detailed planning for each task.

## 2. Execution Rules

1.  Phases must be executed according to their dependencies.
2.  A phase does not need to be entirely complete before another begins
    when independent tasks exist and this is approved during planning.
3.  Each unit of work must have its own branch.
4.  Each unit of work must have a task in `.github/tasks/`.
5.  The `project-planner` must turn roadmap items into detailed tasks.
6.  No task may begin without planning and user approval.
7.  Each task must define acceptance criteria and validations.
8.  The agent may complete a task and open a Pull Request, but may not
    merge it.
9.  The user must review, test, and integrate the Pull Request into
    `main`.
10. The next task may begin only after the previous PR has actually been
    merged into `main`.
11. The history of completed tasks must be preserved.
12. The roadmap must be updated when the scope or phase order changes.

### 2.1 Task statuses

Each individual task uses the following statuses:

-   `PENDING`
-   `IN_PROGRESS`
-   `REVIEW`
-   `APPROVED`
-   `BLOCKED`

The agent must defer the `APPROVED` transition until it starts the next task. At that point, it may mark the previous task `APPROVED` only after verifying that the previous PR received the user's approval and was merged into `main`.

The agent may mark a task as `REVIEW` after implementation and the
planned validations are complete.

### 2.2 Phase completion criteria

A phase is considered complete when:

-   All required deliverables have been implemented.
-   Acceptance criteria have been met.
-   Planned tests are passing.
-   Related documentation has been updated.
-   The corresponding Pull Requests have been merged into `main`.
-   The corresponding PRs have been approved by the user and merged into `main`; the agent records `APPROVED` when the next task starts.

## 3. Phase Overview

  -----------------------------------------------------------------------
  Phase                   Name                    Objective
  ----------------------- ----------------------- -----------------------
  00                      Project Foundation      Prepare the repository
                                                  and development
                                                  governance

  01                      Development             Create local
                          Infrastructure          infrastructure and
                                                  operational foundations

  02                      Application Foundation  Structure the
                                                  application, Design
                                                  System, and conventions

  03                      Identity &              Implement
                          Multi-tenancy           authentication,
                                                  organizations, and
                                                  Workspaces

  04                      Authorization &         Implement authorization
                          Security                and isolation

  05                      Agent-First MCP         Create the MCP server
                          Foundation              and OAuth

  06                      Agent Connections &     Manage agent
                          Sessions                connections and
                                                  sessions

  07                      Real-time & Presence    Implement communication
                                                  and presence

  08                      Agent Experience        Implement tasks,
                                                  activities, and
                                                  navigation

  09                      Core Business Features  Implement files,
                                                  documents, and sharing

  10                      Notifications & Audit   Implement notifications
                                                  and auditing

  11                      Billing & Entitlements  Implement plans,
                                                  payments, and limits

  12                      Search, Onboarding &    Implement the product
                          Dashboard               experience

  13                      Testing & Production    Prepare quality
                          Readiness               controls and production
                                                  operations
  -----------------------------------------------------------------------

The phases may be refined by the `project-planner` into smaller tasks
while respecting dependencies.


## 3.1 Execution Subphases

The phase numbers below are strategic groupings. Each subphase narrows the outcome, but the Project Planner must still split work into small task records. These are planning slices, not pre-approved tasks.

### Phase 00 — Project Foundation
- **00.1 Documentation and repository governance:** consolidate canonical documents, paths and approved decisions.
- **00.2 Copilot instructions and specialized agents:** establish shared rules and clear agent responsibilities.
- **00.3 Planner skill and task system:** implement templates, five-digit task IDs, atomic sizing and approval gates.
- **00.4 Git workflow and repository protections:** document branch/PR lifecycle and configure protections with user authorization.

### Phase 01 — Development Infrastructure
- **01.1 Environment and secrets conventions:** environment templates, local configuration and service boundaries.
- **01.2 PostgreSQL and Redis:** compose services, health checks, persistence and connectivity.
- **01.3 Object storage and email sandbox:** RustFS and Mailpit configuration and validation.
- **01.4 Optional local proxy and operational checks:** Caddy only where required, internal networks and service documentation.

### Phase 02 — Application Foundation
- **02.1 Official Next.js scaffold:** initialize a new app with `npx create-next-app@latest`; verify the generated baseline before custom changes.
- **02.2 Baseline code quality and UI foundation:** TypeScript Strict, Biome and Shadcn UI using official setup instructions.
- **02.3 Design system and theme:** tokens, base layout and Light/Dark/System behavior using official Shadcn examples and `next-themes` where approved.
- **02.4 Application state, forms and navigation foundations:** configure only approved libraries and implement minimal integration slices.
- **02.5 Database and test foundations:** Prisma/PostgreSQL, Vitest, React Testing Library and Playwright in separately reviewable tasks.
- **02.6 Internationalization and error/logging foundations:** next-intl, error boundaries and baseline structured logging.

### Phase 03 — Identity & Multi-tenancy
- **03.1 Better Auth foundation and schema:** install/configure approved version and verify generated schema/migrations.
- **03.2 Email/password account lifecycle:** registration, verification, login and logout as separate atomic tasks where independently reviewable.
- **03.3 Recovery and session lifecycle:** password recovery, session listing/revocation and account lifecycle.
- **03.4 User profile:** profile fields, username, avatar and locale preferences.
- **03.5 Social and stronger authentication:** GitHub OAuth, TOTP and recovery codes.
- **03.6 Organizations and membership:** organization creation, membership and invitations.
- **03.7 Workspace model and switching:** personal/organization workspaces, membership context and switching.
- **03.8 Workspace settings:** settings and preferences with authorization boundaries.

### Phase 04 — Authorization & Security
- **04.1 Trusted execution context:** server-derived user, organization, workspace and agent context.
- **04.2 Central authorization and RBAC:** policies, roles and reusable authorization services.
- **04.3 Resource permissions and tenant isolation:** resource-level checks and cross-tenant tests.
- **04.4 Request and session protections:** rate limiting, Turnstile and session protections.
- **04.5 Security headers and validation:** CSP, headers, input validation and security event foundations.

### Phase 05 — Agent-First MCP Foundation
- **05.1 MCP transport foundation:** official TypeScript SDK, endpoint and Streamable HTTP.
- **05.2 OAuth discovery and client registration:** architecture-approved discovery and registration.
- **05.3 OAuth authorization flow:** Authorization Code, PKCE, consent and scopes.
- **05.4 Token lifecycle and authorization enforcement:** issuance, validation, expiry and revocation.
- **05.5 Initial MCP capabilities:** first tools, resources and prompts, each scoped into reviewable tasks.
- **05.6 Protocol observability and tests:** call logging, protocol tests and authorization tests.

### Phase 06 — Agent Connections & Sessions
- **06.1 Connection registration and identity:** client identity, name, avatar and color.
- **06.2 Connection permissions and revocation:** per-connection authorization and lifecycle.
- **06.3 Agent sessions and history:** session state, history and association with user/workspace.
- **06.4 Agent administration UI:** focused views and management actions.

### Phase 07 — Real-time & Presence
- **07.1 Realtime transport:** select and implement approved WebSocket/SSE boundaries.
- **07.2 Presence and heartbeat:** human/agent presence, expiry and reconnect behavior.
- **07.3 Event delivery and Redis Pub/Sub:** add only where required by the approved architecture.
- **07.4 Collaboration foundation:** Yjs integration as a separate capability with focused tests.

### Phase 08 — Agent Experience
- **08.1 Agent task/activity data model:** task state, activity records and associations.
- **08.2 Activity reporting through MCP:** validated reporting tools and shared business services.
- **08.3 Task and activity UI:** focused panels, states and progress views.
- **08.4 History and contextual navigation:** persisted history and resource navigation.
- **08.5 Realtime updates:** live activity updates and reconnect behavior.

### Phase 09 — Core Business Features
- **09.1 File metadata and storage foundation:** RustFS integration, metadata and validation.
- **09.2 Upload and download lifecycle:** presigned URLs, cleanup and authorization.
- **09.3 Document CRUD and editor:** persistence and Tiptap integration.
- **09.4 Document collaboration and history:** Yjs and history where required.
- **09.5 Sharing and permissions:** user shares, optional public links, expiry and revocation.
- **09.6 MCP tools and resources:** expose the same authorized business services to agents.

### Phase 10 — Notifications & Audit
- **10.1 Notification data and preferences:** persistence and preference rules.
- **10.2 Notification center and realtime delivery:** UI and SSE updates.
- **10.3 Email delivery pipeline:** templates, provider integration, queue and retries.
- **10.4 Security events and append-only audit:** event capture, querying and history UI.

### Phase 11 — Billing & Entitlements
- **11.1 Billing domain model:** plans, subscriptions and payment records.
- **11.2 Mercado Pago integration:** checkout/provider boundary and verified webhooks.
- **11.3 Subscription lifecycle:** renewal, cancellation, upgrade and downgrade.
- **11.4 Entitlements and limits:** backend enforcement and feature flags.
- **11.5 Administrative overrides and billing UI:** controlled administration and user-facing status.

### Phase 12 — Search, Onboarding & Dashboard
- **12.1 Permission-aware search foundation:** PostgreSQL search and workspace-scoped query.
- **12.2 Search experience and filters:** result presentation and filters.
- **12.3 Command Menu:** keyboard navigation, search and permitted quick actions.
- **12.4 Onboarding:** profile, workspace and first agent connection guidance.
- **12.5 Dashboard widgets and preferences:** user/workspace preferences and customization.

### Phase 13 — Testing & Production Readiness
- **13.1 Quality gates and coverage:** CI, unit/integration/E2E and security tests.
- **13.2 Observability:** structured logs, tracing, metrics and dashboards in separate integrations.
- **13.3 Production container and deployment:** production Docker, Caddy and GHCR.
- **13.4 Backup, health and recovery:** backup verification, health checks and graceful shutdown.
- **13.5 Release and operations documentation:** deployment, rollback, update and launch checklist.

## 4. Detailed Phases

## Phase 00 --- Project Foundation

**Objective:** Prepare the repository, documentation, and governance for
AI-assisted development.

### Scope

-   Review and consolidate the approved documents.
-   Create the `.github/` structure.
-   Create global project instructions.
-   Create the `project-planner` agent.
-   Create the `AGENT-git` agent.
-   Create the planning skill.
-   Create the `.github/tasks/` structure.
-   Configure Pull Request and Issue templates.
-   Define commit conventions.
-   Configure protection for the `main` branch.

### Deliverables

-   Initial repository documentation.
-   Copilot instructions.
-   Specialized agents.
-   Planning skill.
-   Task structure.
-   PR templates.
-   GitHub branch protection rules.

### Acceptance criteria

-   Copilot can consult the official project documents.
-   The planning workflow is documented.
-   The Git agent is responsible for all Git operations.
-   The `main` branch is protected.
-   The user retains control over approval and merging.

**Dependencies:** None.

## Phase 01 --- Development Infrastructure

**Objective:** Prepare the local environment and services required for
development.

### Scope

-   Docker Compose.
-   PostgreSQL.
-   Redis.
-   RustFS.
-   Mailpit.
-   Caddy for environments that require a local proxy.
-   Persistent volumes.
-   Health checks.
-   Internal networks.
-   Environment variables.
-   `.env.example`.
-   Separation between development and production environments.

### Deliverables

-   `docker-compose.yml`.
-   Service configurations.
-   Persistent volumes.
-   Documentation for starting and stopping the environment.
-   Service health checks.

### Acceptance criteria

-   All services start through Docker Compose.
-   PostgreSQL accepts local connections.
-   Redis is accessible to the application.
-   RustFS supports S3 operations.
-   Mailpit receives test emails.
-   Data persists after containers restart.
-   Internal services are not unnecessarily exposed.

**Dependencies:** Phase 00.

## Phase 02 --- Application Foundation

**Objective:** Create the base Next.js application structure.

### Scope

-   Initialize Next.js App Router.
-   Configure TypeScript Strict.
-   Configure Tailwind CSS.
-   Configure shadcn/ui.
-   Configure Lucide React.
-   Configure Biome.
-   Configure Vitest.
-   Configure React Testing Library.
-   Configure Playwright.
-   Configure SWR.
-   Configure Zustand.
-   Configure nuqs.
-   Configure React Hook Form and Zod.
-   Configure next-themes.
-   Configure next-intl.
-   Configure Prisma 7 and PostgreSQL.
-   Create the initial directory structure.
-   Create the base layout.
-   Create the initial Design System.
-   Configure error handling.
-   Configure basic logging.

### Deliverables

-   Runnable application.
-   Modular structure.
-   Initial Design System.
-   Test configuration.
-   Linting and formatting configuration.
-   Initial PostgreSQL integration.
-   Functional home page.

### Acceptance criteria

-   Production build succeeds.
-   TypeScript reports no errors.
-   Biome passes.
-   Basic tests pass.
-   The application connects to PostgreSQL.
-   Light, Dark, and System themes work.
-   The initial layout is responsive.

**Dependencies:** Phase 01.

## Phase 03 --- Identity & Multi-tenancy

**Objective:** Implement identity, authentication, and the multi-tenant
structure.

### Scope

-   Integrate Better Auth.
-   Email and password registration.
-   Email and password login.
-   GitHub login.
-   Email verification using OTP.
-   Password recovery.
-   Account deletion.
-   Optional TOTP authentication.
-   Recovery codes.
-   Session management.
-   New-login notifications.
-   User profile.
-   Unique username.
-   Avatar.
-   Language, region, and timezone.
-   Better Auth Organization integration.
-   Organizations.
-   Members.
-   Invitations.
-   Personal Workspaces.
-   Organization Workspaces.
-   Workspace switching.
-   Workspace settings.

### Deliverables

-   Complete authentication flows.
-   User profile.
-   Organizations and Workspaces.
-   Invitations.
-   Manageable sessions.
-   Initial database structure.

### Acceptance criteria

-   Users can register and verify their email.
-   Users can authenticate with email and GitHub.
-   A personal Workspace is created after email verification.
-   Users can create or join organizations.
-   Users can switch between Workspaces.
-   Sessions can be viewed and revoked.
-   TOTP works with recovery codes.
-   Recovery flows comply with the PRD rules.

**Dependencies:** Phase 02.

## Phase 04 --- Authorization & Security

**Objective:** Establish the authorization and security layer before
exposing resources to agents.

### Scope

-   Central authorization service.
-   RBAC.
-   Organization and Workspace roles.
-   Resource-level permissions.
-   Execution context.
-   Multi-tenant isolation.
-   Rate limiting with Redis.
-   Cloudflare Turnstile.
-   Security headers.
-   CSP.
-   Input validation.
-   Session protection.
-   Security-event auditing.
-   Cross-Workspace access tests.

### Deliverables

-   Central authorization service.
-   Access policies.
-   Execution context.
-   Protected operations.
-   Isolation tests.

### Acceptance criteria

-   Users cannot access unauthorized Workspaces.
-   All mutations verify permissions.
-   Sensitive operations have server-side validation.
-   Rate limiting works.
-   Authentication and session protections work.
-   Isolation tests pass.

**Dependencies:** Phase 03.

## Phase 05 --- Agent-First MCP Foundation

**Objective:** Make the platform available to external agents through
MCP.

### Scope

-   Integrate the official MCP SDK for TypeScript.
-   Create the MCP endpoint.
-   Configure Streamable HTTP.
-   Implement OAuth 2.1.
-   Authorization Code.
-   PKCE.
-   Client registration and discovery according to the chosen
    architecture.
-   Scopes.
-   Consent.
-   Token issuance and validation.
-   Revocation.
-   Initial Tools.
-   Initial Resources.
-   Initial Prompts.
-   Dynamic discovery.
-   Authorization integration.
-   MCP call logging.
-   Protocol and authorization tests.

### Deliverables

-   Functional MCP Server.
-   OAuth flow.
-   Initial Tools.
-   Resources and Prompts.
-   Client connection documentation.

### Acceptance criteria

-   A compatible MCP client can connect.
-   OAuth works with PKCE.
-   Expired or revoked tokens are rejected.
-   Scopes are enforced.
-   Tools are discovered dynamically.
-   Every call validates authorization.
-   Business rules are not duplicated between the frontend and MCP.

**Dependencies:** Phase 04.

## Phase 06 --- Agent Connections & Sessions

**Objective:** Allow users to manage agents connected to the platform.

### Scope

-   MCP connection registration.
-   Name, avatar, and color.
-   Client identification.
-   Per-connection permissions.
-   Connection revocation.
-   Session management.
-   Session history.
-   Connection state.
-   Association with user and Workspace.
-   Credential and authorization management.
-   Agent administration interface.

### Deliverables

-   Connection management.
-   Session management.
-   Configurable permissions.
-   Agent interface.

### Acceptance criteria

-   Users can identify their agents.
-   Each connection has its own permissions.
-   Revocation prevents new calls.
-   Sessions are independent.
-   Agents cannot exceed the user's permissions.

**Dependencies:** Phase 05.

## Phase 07 --- Real-time & Presence

**Objective:** Implement real-time communication infrastructure.

### Scope

-   WebSockets.
-   SSE.
-   Redis Pub/Sub when needed.
-   Heartbeats.
-   Human presence.
-   Agent presence.
-   Reconnection.
-   Presence expiration.
-   Activity indicators.
-   Collaboration infrastructure.
-   Initial Yjs integration.

### Deliverables

-   Presence service.
-   Real-time communication.
-   Online indicators.
-   Collaboration infrastructure.

### Acceptance criteria

-   Online users are identified correctly.
-   Online agents are identified correctly.
-   Heartbeats update presence.
-   Presence expires after disconnection.
-   Clients can reconnect.
-   Transient events are not persisted unnecessarily.

**Dependencies:** Phase 06.

## Phase 08 --- Agent Experience

**Objective:** Create the visual and operational experience for
monitoring agents.

### Scope

-   AgentTask.
-   AgentActivity.
-   Activity recording.
-   Task progress.
-   Task states.
-   Activity side panel.
-   History.
-   Execution indicators.
-   Contextual navigation.
-   Resource highlighting.
-   Activity reporting through MCP.
-   Real-time updates.
-   Association between activity, task, session, and connection.

### Deliverables

-   Agent dashboard.
-   Task panel.
-   Activity history.
-   Contextual navigation.
-   MCP monitoring tools.

### Acceptance criteria

-   Users can monitor tasks.
-   Activities appear in real time.
-   Activities persist in history.
-   Clicking an activity navigates to the related resource when
    available.
-   Agents can report progress through MCP.
-   History identifies the responsible connection and session.
-   Internal model thoughts are not stored.

**Dependencies:** Phases 06 and 07.

## Phase 09 --- Core Business Features

**Objective:** Implement business resources used by both humans and
agents.

### Scope

**Files**

-   Upload and download.
-   RustFS.
-   Presigned URLs.
-   Metadata.
-   File validation.
-   Versioning when applicable.
-   Cleanup of incomplete uploads.

**Documents**

-   CRUD.
-   Tiptap editor.
-   Persistence.
-   Yjs collaboration.
-   History as needed.

**Sharing**

-   Sharing with specific users.
-   VIEW and EDIT permissions.
-   Optional public links.
-   Expiration and revocation.
-   Centralized authorization.

**MCP integration**

-   Tools for files.
-   Tools for documents.
-   Tools for sharing.
-   Relevant Resources.

### Deliverables

-   File module.
-   Document module.
-   Sharing module.
-   Related MCP tools.

### Acceptance criteria

-   Upload and download enforce authorization.
-   Files are stored in RustFS.
-   Metadata is persisted in PostgreSQL.
-   Documents can be created and edited.
-   Collaboration works for supported resources.
-   Shares enforce permissions.
-   Agents and humans use the same rules.

**Dependencies:** Phases 04, 05, and 07.

## Phase 10 --- Notifications & Audit

**Objective:** Implement internal communication and traceability.

### Scope

-   Notification.
-   NotificationPreference.
-   Notification center.
-   SSE updates.
-   Email delivery.
-   React Email templates.
-   Resend.
-   Mailpit.
-   BullMQ.
-   Security events.
-   AuditLog.
-   Audit queries.
-   Administrative history.

### Deliverables

-   Notification center.
-   Transactional emails.
-   Audit service.
-   Audit interface.

### Acceptance criteria

-   Notifications are persisted.
-   Notifications update in real time.
-   Emails are sent asynchronously.
-   Failures can be retried.
-   Critical notifications cannot be disabled.
-   Auditing is append-only.
-   Human and agent actions can be identified.

**Dependencies:** Phases 03, 04, 05, and 08.

## Phase 11 --- Billing & Entitlements

**Objective:** Implement plans, payments, and Workspace limits.

### Scope

-   Plan.
-   Subscription.
-   Payment.
-   WebhookEvent.
-   Mercado Pago integration.
-   Subscription management.
-   Cancellation.
-   Renewal.
-   Idempotent webhooks.
-   Entitlements.
-   Per-plan limits.
-   Downgrade.
-   Upgrade.
-   Feature Flags.
-   Administrative overrides.

### Deliverables

-   Billing system.
-   Mercado Pago integration.
-   Plan controls.
-   Workspace entitlements.
-   Limit management.

### Acceptance criteria

-   Subscriptions belong to Workspaces.
-   Webhooks are validated and idempotent.
-   Subscription state is updated correctly.
-   Limits are enforced by the backend.
-   Downgrades do not delete members or data.
-   Restricted features are handled according to plan policy.
-   The internal model does not depend directly on Mercado Pago.

**Dependencies:** Phases 03 and 04.

## Phase 12 --- Search, Onboarding & Dashboard

**Objective:** Complete the platform user experience.

### Scope

**Search**

-   Global search.
-   PostgreSQL Full Text Search.
-   Filters.
-   Workspace-scoped results.
-   Permissions applied to results.

**Command Menu**

-   Ctrl/Cmd+K.
-   Navigation.
-   Quick actions.
-   Search.
-   Workspace context.

**Onboarding**

-   First steps.
-   Profile setup.
-   Workspace guidance.
-   First MCP connection.
-   Initial agent guidance.

**Dashboard**

-   Configurable widgets.
-   Drag and drop.
-   Preferences per user and Workspace.
-   Task and activity data.
-   Relevant indicators.

### Deliverables

-   Global search.
-   Command Menu.
-   Onboarding.
-   Customizable dashboard.

### Acceptance criteria

-   Search respects permissions.
-   Command Menu executes permitted actions.
-   Onboarding tracks user progress.
-   Dashboard supports customization.
-   Preferences are persisted.
-   The interface works on desktop, tablet, and mobile.

**Dependencies:** Phases 03, 08, 09, and 10.

## Phase 13 --- Testing & Production Readiness

**Objective:** Prepare the platform for reliable deployment and
operation.

### Scope

-   Test coverage.
-   E2E tests.
-   Security tests.
-   Multi-tenant tests.
-   MCP tests.
-   Load tests for critical areas.
-   Complete observability.
-   Sentry.
-   OpenTelemetry.
-   Prometheus.
-   Loki.
-   Tempo.
-   Grafana.
-   Production Docker configuration.
-   Caddy.
-   GHCR.
-   GitHub Actions CI/CD.
-   Backup strategy.
-   Health checks.
-   Graceful shutdown.
-   Update policy.
-   Deployment documentation.
-   Operational documentation.

### Deliverables

-   CI/CD pipeline.
-   Production images.
-   Deployment configuration.
-   Observability.
-   Backups.
-   Operational documentation.
-   Launch checklist.

### Acceptance criteria

-   CI pipeline passes.
-   Production build works.
-   Critical tests pass.
-   Multi-tenant isolation has been validated.
-   MCP flows have been tested.
-   Services have health checks.
-   Backups have been tested.
-   Deployment and rollback procedures are documented.
-   Secrets are not exposed.
-   The application can be deployed to a VPS using Docker Compose.

**Dependencies:** Production launch depends on the required product capabilities being complete. CI, test infrastructure, observability foundations, backup design and deployment experiments may be introduced progressively when their own prerequisites are satisfied; this phase is not a blanket prohibition on earlier quality work.

## 5. Phase Dependencies

Simplified overview:

``` text
00 Project Foundation
          |
          v
01 Development Infrastructure
          |
          v
02 Application Foundation
          |
          v
03 Identity & Multi-tenancy
          |
          v
04 Authorization & Security
          |
          v
05 Agent-First MCP Foundation
          |
          v
06 Agent Connections & Sessions
          |
          v
07 Real-time & Presence
          |
          v
08 Agent Experience
          |
          +-------------------+
          |                   |
          v                   v
09 Core Business       10 Notifications
   Features                & Audit
          |                   |
          +---------+---------+
                    |
                    v
          12 Search, Onboarding
               & Dashboard

03 + 04
   |
   v
11 Billing & Entitlements

All phases
    |
    v
13 Production Readiness
```

This diagram is simplified. Specific dependencies must be defined in
each task by the `project-planner`.

Phases 09, 10, and 11 may proceed in parallel when their dependencies
are satisfied and approved planning allows it.

## 6. Task Strategy

The roadmap will be converted into individual tasks.

Tasks must be numbered sequentially:

``` text
.github/tasks/
├── 00001_initial_repository_setup.md
├── 00002_github_agent_governance.md
├── 00003_docker_postgres_redis.md
├── 00004_rustfs_mailpit.md
└── ...
```

Each task must contain:

-   ID.
-   Title.
-   Phase.
-   Status.
-   Branch.
-   Objective.
-   Context.
-   References.
-   Scope.
-   Out of scope.
-   Dependencies.
-   Planned commits.
-   Acceptance criteria.
-   Validations.
-   Result.
-   Pull Request.

The `project-planner` must consult the roadmap and existing tasks before
creating a new task.

It must not create all tasks for all phases in advance. Planning must be
incremental, preserving context and avoiding obsolete tasks.

## 6.1 Atomic Task Sizing and Technical Preview

The roadmap is strategic direction, not a batch of implementation instructions. A phase or subphase must never be implemented as one large task merely because its scope is listed together.

Every implementation task must deliver one coherent, observable outcome, be independently testable and reviewable, and preferably affect approximately 1–5 files. Split independent behaviors, modules, integrations or validation concerns. Do not split inseparable vertical slices mechanically by file. If more than five files are expected, explain why they are inseparable or split the task.

Before approval, show the current state inspected, expected files/modules and intended change in each (confirmed vs estimated), exact implementation sequence, CLI/generator/official example to reuse, documentation and Context7 research actually performed, dependencies with rationale, out-of-scope items, validation commands, estimated diff size and atomicity rationale.

For a new Next.js application, use the official `create-next-app` CLI (`npx create-next-app@latest`) with options matching approved project decisions. Do not manually create the initial framework structure or install core tooling one package at a time when the official scaffolder supports it. Verify the generated baseline before project-specific adjustments.

For Shadcn UI features, consult the official example first. Prefer copying the official example substantially unchanged when it satisfies requirements; adapt only what the existing architecture, localization, accessibility or design system requires. State these adaptations in the plan. Do not recreate functionality already supplied by the library.

Use Context7 MCP for version-specific documentation when available. Identify the exact installed version and library, retrieve relevant docs, and report when Context7 is unavailable. Never claim research that was not performed.

## 7. Branch and Pull Request Strategy

Each unit of work has its own branch.

Examples:

-   `chore/initial-repository-setup`
-   `chore/docker-infrastructure`
-   `feat/authentication`
-   `feat/workspaces`
-   `feat/mcp-server`
-   `feat/agent-activity`

Rules:

1.  Never work directly on `main`.
2.  Before starting a task, inspect the repository state.
3.  Synchronize with `origin/main` before creating the work branch,
    without overwriting local changes.
4.  Use small, logical commits.
5.  Use Conventional Commits.
6.  Record commit hashes in the task.
7.  Push the branch.
8.  Open a Pull Request.
9.  Wait for the user's review and tests.
10. The agent never merges.
11. The next task starts only after the previous task's PR has been
    merged.
12. If the PR requires changes, continue on the same branch.
13. If the PR is closed without being merged, stop the workflow and ask
    the user.

All Git and GitHub CLI operations are performed exclusively by
`AGENT-git`.

## 8. Global Quality Criteria

Every phase must comply with:

-   TypeScript Strict.
-   Biome.
-   Automated tests.
-   Multi-tenant isolation.
-   Server-side authorization.
-   Zod validation.
-   Consistent error handling.
-   Structured logs.
-   Data security.
-   Updated documentation.
-   Human review.

A feature is not considered complete merely because its code has been
written.

It must satisfy its planned acceptance criteria and validations.

## 9. Roadmap Evolution

The roadmap may be changed when:

-   A technical dependency changes.
-   A feature needs to be brought forward.
-   A technical limitation is discovered.
-   The product scope changes.
-   An architectural decision is revised.

Significant changes must follow the planning and approval process.

The history of completed tasks must not be rewritten to reflect later
changes.

**Final rule:** The roadmap defines the direction and order of
development. The `project-planner` turns that direction into small,
independently verifiable tasks where possible, which are approved by the
user before implementation.
