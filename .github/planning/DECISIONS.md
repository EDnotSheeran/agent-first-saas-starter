# DECISIONS.md

**Project:** Agent-First SaaS Starter\
**Version:** 0.1.0\
**Status:** Approved

## 1. Purpose

This document records architectural, technical, and development
decisions that must be respected by all AI agents and developers working
on the project.

These decisions serve as a reference to:

-   Prevent contradictory decisions between agents.
-   Prevent technology substitutions without justification and approval.
-   Preserve architectural consistency.
-   Record the context and consequences of important decisions.
-   Facilitate future architecture reviews.

`DECISIONS.md` complements `PRD.md` and does not replace the
architecture, database, or planning documents.

## 2. Conventions

Each decision must include:

-   **ID:** Sequential identifier in the `ADR-001` format.
-   **Title:** Short description of the decision.
-   **Status:** Current state.
-   **Context:** Problem or need that motivated the decision.
-   **Decision:** Chosen solution.
-   **Consequences:** Positive impacts, limitations, and resulting
    responsibilities.

### Available statuses

-   `ACCEPTED`: Approved and currently valid decision.
-   `PROPOSED`: Proposed decision awaiting approval.
-   `DEPRECATED`: Decision that should no longer be used.
-   `SUPERSEDED`: Decision replaced by another decision.

### Rules

1.  Agents must respect all `ACCEPTED` decisions.
2.  No agent may unilaterally replace an accepted decision.
3.  Significant architectural changes require planning and user
    approval.
4.  A replaced decision must not be deleted; its history must be
    preserved.
5.  New decisions must use the next available sequential ID.
6.  Decisions must be specific and verifiable, avoiding vague
    descriptions.
7.  When a decision affects another document, the related documents must
    be updated as part of the same planning process.

------------------------------------------------------------------------

# 3. Accepted decisions

## ADR-001 --- Agent-First architecture with external agents

**Status:** ACCEPTED

**Context:**\
The platform must allow external AI agents to interact with its
resources without implementing its own artificial intelligence runtime.

**Decision:**

-   Agents will be external clients connected through MCP.
-   The platform will not run model inference.
-   There will be no model management, token cost management, or
    internal orchestrator.
-   Harnesses such as GitHub Copilot, Claude Code, Codex, and Cursor
    will be responsible for agent execution and autonomy.
-   The platform will be responsible for authentication, authorization,
    validation, and operation logging.

**Consequences:**

-   The platform will not depend on a specific AI provider.
-   Users can choose their AI model and client.
-   Operation security remains the server's responsibility.

## ADR-002 --- MCP as the central interface for agents

**Status:** ACCEPTED

**Context:**\
A standardized interface is needed for external agents to access
platform resources.

**Decision:**

-   MCP will be mandatory and central to the Agent-First architecture.
-   Use the official MCP SDK for TypeScript.
-   Use Streamable HTTP.
-   Implement OAuth 2.1 Authorization Code with PKCE.
-   Provide Tools, Resources, and Prompts.
-   Implement dynamic tool discovery based on permissions and context.
-   MCP and the frontend must use the same services and business rules.

**Consequences:**

-   Business rules will not be implemented separately for agents.
-   Every MCP operation must pass server-side authorization.
-   Hiding tools during discovery is not considered a security
    mechanism.
-   The integration between Better Auth and the MCP Authorization Server
    must be explicitly planned.

## ADR-003 --- Next.js as the main application

**Status:** ACCEPTED

**Context:**\
The project needs a full-stack application with an integrated frontend
and backend.

**Decision:**

-   Use Next.js with the App Router.
-   Use TypeScript Strict.
-   Use Server Components by default.
-   Use Client Components only when browser interactivity is required.
-   Use Server Actions for internal application operations.
-   Use Route Handlers for APIs, webhooks, MCP, and external
    integrations.
-   Do not use tRPC.

**Consequences:**

-   The application will have a unified full-stack architecture.
-   Backend operations will remain protected by server-side validation
    and authorization.
-   Public APIs and integrations will have explicit contracts.

## ADR-004 --- PostgreSQL as the primary database

**Status:** ACCEPTED

**Context:**\
The platform has relational data, multi-tenancy, permissions, auditing,
and persistent history.

**Decision:**

-   Use PostgreSQL from the beginning.
-   Use Prisma 7 as the ORM.
-   Do not use SQLite as the primary database, including during
    development.
-   Redis will be used for ephemeral data, caching, presence, and
    queues, not as a replacement for persistent storage.

**Consequences:**

-   Development and production will use the same database engine.
-   Workspace isolation rules must be applied to all queries and
    mutations.
-   Migrations must be versioned and reviewed.

## ADR-005 --- Better Auth for authentication

**Status:** ACCEPTED

**Context:**\
The application needs traditional authentication, social OAuth,
sessions, organizations, and two-factor authentication.

**Decision:**

-   Use Better Auth.
-   Use the organization plugin to support organizations and Workspaces.
-   Initially support email and password and GitHub login.
-   Google may be added in the future.
-   Use email OTP for verification, recovery, and account deletion.
-   Use TOTP as an optional two-factor authentication method.
-   MCP OAuth will be handled separately from web authentication.

**Consequences:**

-   Web authentication and MCP client authorization will have distinct
    responsibilities.
-   The MCP OAuth integration must not assume that Better Auth already
    provides all required Authorization Server capabilities.
-   Implementation must comply with the security requirements defined in
    the PRD.

## ADR-006 --- Workspace-based multi-tenancy

**Status:** ACCEPTED

**Context:**\
Users need to work in personal spaces and organizations with multiple
members.

**Decision:**

-   Every user will have a personal Workspace.
-   Organizations may have multiple Workspaces.
-   Resources will belong to a Workspace.
-   Users may participate in multiple organizations.
-   Internal departments or teams will not be implemented in the first
    version.
-   Use Better Auth Organization as the foundation for organization and
    membership management.
-   The relationship between organizations and Workspaces must be
    explicit in the data model.

**Consequences:**

-   All resource operations must validate the active Workspace context.
-   Authorization must consider the user's role and resource-specific
    permissions.
-   The data model will be detailed in `DATABASE.md`.

## ADR-007 --- Server-side authorization and tenant isolation

**Status:** ACCEPTED

**Context:**\
The platform will be accessed by humans and external agents. Security
cannot depend on the frontend or MCP client behavior.

**Decision:**

-   All authorization must be validated on the server.
-   Every query and mutation must enforce Workspace isolation.
-   Authorization must consider the user's role, MCP connection
    permissions, and resource permissions.
-   An agent connection must never increase the privileges of its
    responsible user.
-   Dynamic tool discovery is only a context optimization, not a
    security boundary.

**Consequences:**

-   Domain services will be responsible for permission validation.
-   Frontend and MCP operations will reuse the same services.
-   Tests must cover cross-Workspace access attempts.

## ADR-008 --- Redis and BullMQ for asynchronous processing

**Status:** ACCEPTED

**Context:**\
The platform needs to run notifications, background tasks, event
processing, and other asynchronous operations.

**Decision:**

-   Use Redis.
-   Use BullMQ for queues and workers.
-   Workers will run in processes or containers separate from the web
    server.
-   Important operations must be idempotent.
-   Queues must have retry, backoff, and failure-handling policies.

**Consequences:**

-   Long-running operations must not block web requests.
-   Failures can be reprocessed in a controlled manner.
-   Redis will not be used as the definitive store for history.

## ADR-009 --- RustFS for object storage

**Status:** ACCEPTED

**Context:**\
The platform needs to store files and large results without overloading
PostgreSQL.

**Decision:**

-   Use RustFS as self-hosted S3-compatible object storage.
-   Store metadata in PostgreSQL.
-   Store files and large payloads in RustFS.
-   Use presigned URLs for direct browser uploads.
-   Create a storage abstraction to allow future migration to S3 or
    Cloudflare R2.
-   Do not use MinIO as the initial solution.

**Consequences:**

-   The backend will not need to proxy all upload bytes.
-   The server remains responsible for authorizing uploads and
    downloads.
-   Files must have metadata, validation, and access policies.

## ADR-010 --- Real-time collaboration

**Status:** ACCEPTED

**Context:**\
Humans and agents need to follow activities and collaborate on the same
resources.

**Decision:**

-   Use WebSockets for bidirectional communication.
-   Use SSE for notifications and server-to-client events when
    appropriate.
-   Use Redis for presence and heartbeats.
-   Use Yjs for collaboration in documents and resources that require
    shared editing.
-   Use Tiptap as the document editor.

**Consequences:**

-   Presence and cursors will be ephemeral data.
-   Activity history will be persisted separately.
-   Yjs will not be applied indiscriminately to every resource.

## ADR-011 --- Transactional Outbox for important events

**Status:** ACCEPTED

**Context:**\
Important events must not be lost when a database transaction commits
but asynchronous processing fails.

**Decision:**

-   Use the Transactional Outbox pattern in PostgreSQL for important
    events.
-   Process events through workers using BullMQ.
-   Use Redis and WebSockets for ephemeral events.
-   Do not use Outbox for heartbeats, cursors, or high-frequency events
    that do not require persistence.

**Consequences:**

-   Important events can be processed reliably.
-   Consumers must implement idempotency.
-   Delivery may be repeated, so the system must not rely on
    exactly-once execution.

## ADR-012 --- Notifications and email

**Status:** ACCEPTED

**Context:**\
The platform needs internal notifications and email communication.

**Decision:**

-   Persist internal notifications in PostgreSQL.
-   Use SSE to update the notification center.
-   Use BullMQ for asynchronous delivery.
-   Use Resend in production.
-   Use Mailpit during development.
-   Use React Email for templates.
-   Critical security notifications cannot be disabled.

**Consequences:**

-   User preferences may control non-critical notifications.
-   Delivery failures can be reprocessed.
-   Important notifications will have persistent history.

## ADR-013 --- Mercado Pago as the first payment provider

**Status:** ACCEPTED

**Context:**\
The platform needs Workspace-based billing and plan-based resource
controls.

**Decision:**

-   Implement Mercado Pago first.
-   The internal billing model must be independent of the provider.
-   Subscriptions will belong to Workspaces.
-   Webhooks must be validated and processed idempotently.
-   Stripe may be added in the future.

**Consequences:**

-   Business rules will not depend directly on Mercado Pago's data
    format.
-   Entitlements will be managed internally.
-   Downgrades must not delete existing members or data.

## ADR-014 --- Design System based on shadcn/ui

**Status:** ACCEPTED

**Context:**\
The application needs a consistent, customizable, and responsive
interface.

**Decision:**

-   Use Tailwind CSS.
-   Use shadcn/ui as the component foundation.
-   Use Lucide React for icons.
-   Use CSS variables and design tokens.
-   Support Light, Dark, and System themes.
-   Allow palette and token customization.
-   Build shared components without unnecessary abstractions.

**Consequences:**

-   Components must respect Design System tokens.
-   The visual experience must remain consistent across modules.
-   The application must be responsive on desktop, tablet, and mobile.

## ADR-015 --- Frontend state management

**Status:** ACCEPTED

**Context:**\
The application needs to manage remote data, global UI state, and
navigation state.

**Decision:**

-   Use SWR for client-side remote data caching and synchronization.
-   Use Zustand only for global UI state.
-   Use nuqs for state synchronized with the URL.
-   Use React Hook Form and Zod for forms.
-   Avoid duplicating server-owned or URL-owned data in Zustand.

**Consequences:**

-   Each state type will have a defined responsibility.
-   Global state will remain small and predictable.
-   Forms will have consistent validation.

## ADR-016 --- Internationalization and regional preferences

**Status:** ACCEPTED

**Context:**\
The platform must support different languages, regions, and time zones.

**Decision:**

-   Use next-intl.
-   Do not use locale prefixes in URLs.
-   Store the language in a cookie and in the user's profile.
-   Treat language, region, and time zone as independent settings.
-   Do not automatically derive region or time zone from the language.

**Consequences:**

-   The language can change without changing the region or time zone.
-   Caching must account for the language whenever rendered content
    depends on it.

## ADR-017 --- Testing and code quality

**Status:** ACCEPTED

**Context:**\
The project needs automated validation and consistent standards for
AI-assisted development.

**Decision:**

-   Use Vitest for unit and integration tests.
-   Use React Testing Library for components.
-   Use Playwright for E2E tests.
-   Use MSW for API mocking.
-   Use Biome for linting and formatting.
-   Use TypeScript Strict for type checking.
-   Use Husky and lint-staged for local hooks.
-   Use Commitlint and Conventional Commits for standardization.
-   Use GitHub Actions for CI.
-   Use Renovate for controlled dependency updates.

**Consequences:**

-   Jest and ESLint/Prettier will not be added without justification and
    approval.
-   Changes must pass the relevant checks before being considered
    complete.
-   MCP tests may use the official SDK without running an AI model.

## ADR-018 --- Self-hosted infrastructure with Docker

**Status:** ACCEPTED

**Context:**\
The environment must be reproducible locally and support deployment to a
VPS.

**Decision:**

-   Use Docker Compose.
-   Separate services into containers.
-   Use Caddy as the reverse proxy and HTTPS manager.
-   Use GHCR to store images.
-   Use GitHub Actions for CI/CD.
-   Maintain separate development and production configurations.
-   Do not expose PostgreSQL, Redis, or RustFS directly to the internet.
-   Do not use blind automatic container updates.

**Consequences:**

-   Local and production environments will have reproducible
    infrastructure.
-   Persistent data must use volumes.
-   Production updates must be controlled.

## ADR-019 --- Observability

**Status:** ACCEPTED

**Context:**\
The platform needs to identify errors, monitor performance, and diagnose
problems.

**Decision:**

-   Use Pino for structured logs.
-   Use Sentry for error monitoring.
-   Use OpenTelemetry for instrumentation.
-   Use Prometheus, Loki, Tempo, and Grafana for metrics, logs, and
    traces.
-   Make advanced observability available as an optional Docker Compose
    profile.

**Consequences:**

-   Logs must contain sufficient context for investigation.
-   Critical operations must be traceable.
-   Sensitive data must not be recorded in logs.

## ADR-020 --- Append-only auditing

**Status:** ACCEPTED

**Context:**\
The platform needs to maintain a reliable history of actions performed
by users and agents.

**Decision:**

-   Implement append-only auditing.
-   Record actor, action, resource, Workspace, origin, result, and
    timestamp.
-   Do not allow application-level editing or deletion of audit records.
-   Allow OWNER and ADMIN users to query records according to
    authorization rules.

**Consequences:**

-   Relevant actions can be investigated.
-   Auditing must distinguish human operations from agent operations.
-   Auditing does not replace technical logs.

## ADR-021 --- Mandatory planning for significant changes

**Status:** ACCEPTED

**Context:**\
Development will be performed primarily by AI agents. Uncoordinated
changes and implicit architectural decisions must be prevented.

**Decision:**

-   New features, integrations, and significant architectural changes
    require planning before implementation.
-   Planning will be performed by the `project-planner` agent.
-   Tasks will be recorded in `.github/tasks/`.
-   Each task must include scope, acceptance criteria, validations, and
    planned commits.
-   The agent must wait for user approval before implementation.
-   Small bug fixes may follow a reduced workflow.

**Consequences:**

-   Development history will be traceable.
-   Implementation will have clear scope and criteria.
-   Agents cannot turn implicit assumptions into architectural changes.

## ADR-022 --- Git governance through a specialized agent

**Status:** ACCEPTED

**Context:**\
Multiple agents may work in the repository. Git operations must be
centralized to prevent conflicts and unauthorized changes to the main
branch.

**Decision:**

-   All Git and GitHub CLI operations must be executed exclusively by
    `.github/agents/AGENT-git.agent.md`.
-   Other agents must request Git operations from `AGENT-git`.
-   Each unit of work will have its own branch.
-   No agent may work directly on `main`.
-   The user is the only person responsible for approving and merging
    into `main`.
-   The agent may create commits, push, and open Pull Requests when
    authorized by the workflow.
-   The next task may only start after the previous PR has actually been
    merged into `main` by the user.
-   Tasks will be recorded in `.github/tasks/` and must not overwrite
    the history of completed tasks.

**Consequences:**

-   The `main` branch remains under the user's control.
-   Each change can be reviewed independently.
-   Commit and Pull Request history will be traceable.
-   Agent instructions must be complemented by branch protection and
    appropriate GitHub permissions.

------------------------------------------------------------------------

# 4. Proposing a new decision

When an agent identifies the need for a decision that is not yet
documented, it must:

1.  Consult this document to check whether a related decision already
    exists.
2.  Present the problem and relevant alternatives.
3.  Explain the advantages, limitations, and impacts of each
    alternative.
4.  Recommend an option with justification.
5.  Wait for user approval when the decision changes architecture,
    technology, or significant behavior.
6.  Record the approved decision using the next available ID.

Agents must not add decisions with `ACCEPTED` status without user
approval.

# 5. Reviewing and replacing decisions

An accepted decision may be reviewed when:

-   A technology is no longer maintained.
-   A significant technical limitation is discovered.
-   A new product requirement demands a change.
-   A previous decision causes important problems.
-   An alternative offers relevant benefits that justify migration.

The process must:

1.  Create a new proposal.
2.  Explain why the current decision needs to change.
3.  Identify impacts and the migration plan.
4.  Wait for approval.
5.  Record the new decision.
6.  Mark the previous decision as `SUPERSEDED` or `DEPRECATED`.

History must never be deleted.

# 6. Relationship with other documents

  Document            Responsibility
  ------------------- -----------------------------------------
  `PRD.md`            Product requirements and vision
  `DECISIONS.md`      Record of approved decisions
  `ARCHITECTURE.md`   Architecture and technical organization
  `DATABASE.md`       Data model and relationships
  `ROADMAP.md`        Development phases and sequence
  `TASKS.md`          Task overview
  `.github/tasks/`    Detailed history of each task

**Final rule:** If an implementation suggested by an agent conflicts
with an `ACCEPTED` decision, the recorded decision takes precedence. The
agent must identify the conflict and request a review; it must never
change the decision unilaterally.
