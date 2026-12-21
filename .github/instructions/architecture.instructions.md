---
applyTo: src/\*\*/\*
---

# Architecture Instructions

These instructions define the architectural rules that GitHub Copilot
must follow when creating or modifying application code in the
Agent-First SaaS Starter.

They complement the approved `.github/planning/ARCHITECTURE.md`, `.github/planning/DECISIONS.md`,
`.github/planning/DATABASE.md`, and `.github/planning/PRD.md`. They do not replace those documents.

## 1. Source of Truth

Before making architectural changes:

1.  Read the relevant sections of `.github/planning/ARCHITECTURE.md`.
2.  Check applicable decisions in `.github/planning/DECISIONS.md`.
3.  Check data model rules in `.github/planning/DATABASE.md`.
4.  Check product behavior in `.github/planning/PRD.md`.
5.  Follow the approved task in `.github/tasks/`.

Do not silently change an approved architectural decision. If a
requirement conflicts with the architecture, stop and report the
conflict to the user through the planning workflow.

## 2. Architectural Style

The application follows a modular monolith architecture built around
Next.js App Router, with separate worker processes and supporting
infrastructure services where required.

Use clear boundaries between:

-   Presentation
-   Application
-   Domain
-   Infrastructure

The dependency direction must remain inward:

-   Presentation may depend on application interfaces and presentation
    utilities.
-   Application coordinates use cases and depends on domain concepts and
    abstractions.
-   Domain contains business rules and must not depend on Next.js,
    Prisma, Redis, MCP SDKs, or other infrastructure.
-   Infrastructure implements persistence, external integrations,
    messaging, and other technical adapters.

Do not introduce additional architectural layers or abstractions without
a concrete need.

## 3. Feature-Oriented Organization

Organize business code by feature or domain capability rather than
creating large generic folders containing unrelated functionality.

The expected high-level structure is:

``` text
src/
├── app/
├── components/
├── features/
├── hooks/
├── lib/
├── server/
├── workers/
└── types/
```

Use the existing repository structure as the source of truth. Do not
create empty folders or pre-create every planned feature module.

A feature may contain relevant domain, application, infrastructure, UI,
schemas, and tests when this improves cohesion. Avoid duplicating shared
logic across features.

Keep root-level configuration files at the repository root.

## 4. Next.js Application Boundaries

Use Next.js App Router.

Organize route segments with route groups where appropriate, such as:

-   `(auth)` for authentication screens.
-   `(dashboard)` for authenticated application screens.
-   `api` for HTTP endpoints and protocol integrations.

Follow these rules:

-   Prefer React Server Components by default.
-   Use Client Components only when browser interactivity or client-side
    state is required.
-   Keep server-only code out of client bundles.
-   Do not import database clients, secrets, or server services into
    Client Components.
-   Use Server Actions for appropriate application mutations initiated
    by the web interface.
-   Use Route Handlers for HTTP APIs, webhooks, protocol endpoints, and
    integrations that require an HTTP interface.
-   Keep route files thin. They should validate transport input,
    establish context, invoke application services, and map results to
    transport responses.
-   Do not place business rules directly in pages, layouts, Server
    Actions, or Route Handlers.

Do not introduce tRPC. Follow the approved Next.js server-side approach.

## 5. Application Services and Shared Business Logic

Business operations must be implemented in application services or use
cases.

The same business operation must be reusable by:

-   The web application.
-   MCP Tools, Resources, and Prompts where applicable.
-   Background workers.
-   Other approved internal entry points.

Transport-specific code must not duplicate business rules.

An application service should receive an explicit execution context and
validated input, perform authorization where required, coordinate domain
behavior and repositories, and return a defined result.

Avoid coupling application services to HTTP request or response objects,
React components, or MCP transport objects.

## 6. Execution Context

Operations that depend on identity or tenancy must use an explicit
execution context.

The conceptual context may include:

-   `userId`
-   `workspaceId`
-   `organizationId`
-   `origin` (`web`, `mcp`, `worker`, or `system`)
-   `agentConnectionId`
-   `agentSessionId`

Only include values that are relevant and available for the operation.
Do not invent identities or infer authorization from missing context.

The context must be established and validated at trusted server
boundaries. Never trust client-supplied identifiers without checking
that the authenticated principal may act within the referenced Workspace
or Organization.

System and worker contexts must be explicit and narrowly scoped. Do not
use a system context to bypass normal authorization for convenience.

## 7. Authorization and Tenant Isolation

Authorization is mandatory and must be enforced server-side.

Every operation involving a protected resource must verify the
applicable:

1.  Authenticated user or explicitly authorized system identity.
2.  Organization and Workspace membership or access.
3.  Role-based permissions.
4.  Resource-level permissions.
5.  Agent connection permissions, when the origin is MCP.
6.  OAuth scopes, when applicable.

Effective agent permissions must never exceed the authenticated user's
permissions or the permissions granted to the specific connection and
resource.

Apply tenant constraints in the application and persistence layers. Do
not rely only on UI filtering, hidden navigation, MCP tool discovery, or
client-provided Workspace IDs.

For queries and mutations:

-   Scope resource access to the authorized Workspace.
-   Validate ownership and membership before returning data.
-   Prevent cross-tenant reads, writes, updates, and deletes.
-   Include negative tests for cross-Workspace access.
-   Avoid unscoped repository methods for tenant-owned entities.

Do not assume that possession of a resource ID grants access.

## 8. Persistence and Prisma

Use PostgreSQL and Prisma 7 according to the approved decisions.

Prisma access belongs in the infrastructure/persistence boundary,
normally through repositories or dedicated persistence adapters.

Rules:

-   Do not access Prisma directly from React components.
-   Do not scatter Prisma queries across pages, Server Actions, Route
    Handlers, or MCP handlers.
-   Do not expose Prisma model types as public API contracts.
-   Map persistence records to application or domain representations
    where appropriate.
-   Keep tenant-scoped queries explicit.
-   Use database constraints and foreign keys to enforce data integrity.
-   Use transactions for operations that must be atomic.
-   Use migrations for schema changes.
-   Never edit an already-applied migration to change production
    history.
-   Review generated migrations before applying them to shared or
    production environments.

Do not add a second ORM or database abstraction without an approved
architectural decision.

## 9. MCP Server Boundary

MCP is a central and required product interface for external agents.

Keep MCP transport and protocol concerns in a dedicated server boundary.
Organize MCP implementation around the approved architecture, including
concerns such as:

-   Authentication and OAuth.
-   Transport.
-   Tools.
-   Resources.
-   Prompts.
-   Discovery.
-   Authorization integration.
-   Request context.
-   Logging and error mapping.

MCP handlers must remain thin. They should validate protocol input,
establish the trusted execution context, invoke shared application
services, and format protocol responses.

Do not implement business rules directly inside MCP Tools.

MCP access must use the same application services and authorization
policies as the web application.

Keep MCP OAuth authorization separate from Better Auth web sessions.
Follow the approved OAuth 2.1 Authorization Code with PKCE design.

Do not treat tool visibility or discovery as a security boundary. Every
invocation must perform authorization.

## 10. Background Workers and Asynchronous Processing

Long-running or asynchronous work belongs in dedicated worker processes
using the approved Redis and BullMQ infrastructure.

Workers must:

-   Validate job payloads.
-   Use explicit execution context.
-   Enforce authorization or a narrowly scoped system policy.
-   Be idempotent where retries are possible.
-   Handle failures and retries deliberately.
-   Emit structured logs.
-   Avoid depending on in-memory state from the web process.

Do not run long-running jobs inside a request handler when they should
be processed asynchronously.

Keep worker startup and lifecycle separate from the Next.js web process.

## 11. Events and Transactional Outbox

Use the transactional outbox pattern when a database change must
reliably produce an asynchronous event or job.

Persist the business change and its outbox record in the same database
transaction.

Outbox processing must account for:

-   Retries.
-   Duplicate delivery.
-   Idempotent consumers.
-   Failure visibility.
-   Safe reprocessing.

Do not assume Redis Pub/Sub or an in-memory event emitter provides
durable delivery.

Separate durable business events from ephemeral events such as presence,
heartbeats, and transient UI updates.

## 12. Files and Object Storage

Use RustFS as the S3-compatible object storage service.

Keep file metadata and ownership information in PostgreSQL. Store file
bytes in RustFS.

Use presigned URLs for suitable upload and download flows.

The application must:

-   Authorize the operation before issuing a presigned URL.
-   Validate upload metadata and file constraints.
-   Verify the uploaded object before marking an upload complete.
-   Associate every file with its authorized Workspace and owner
    context.
-   Avoid exposing internal storage credentials to clients.
-   Handle incomplete uploads and cleanup.
-   Enforce download authorization.

Do not store large file payloads in PostgreSQL unless an approved
requirement explicitly calls for it.

## 13. Real-time Communication and Collaboration

Use the approved real-time architecture based on WebSockets, SSE, Redis,
and Yjs where appropriate.

Choose the transport according to the interaction:

-   SSE for suitable server-to-client event streams.
-   WebSockets for bidirectional real-time communication.
-   Redis for cross-process coordination and ephemeral state.
-   Yjs for collaborative document state where required.

Presence and heartbeat data are ephemeral and should use expiration/TTL
behavior.

Do not treat ephemeral presence as durable audit or business history.

Persist meaningful business activities separately from transport events.

## 14. Agent Tasks, Sessions, and Activities

Keep these concepts separate:

-   `AgentConnection`: an authorized integration or client connection.
-   `AgentSession`: a particular interaction session.
-   `AgentTask`: a unit of work performed by an agent.
-   `AgentActivity`: an observable event or action associated with agent
    work.

Do not collapse these entities into one generic agent record.

Persist task and activity history according to the database design.
Large payloads may be stored in RustFS with metadata and references in
PostgreSQL.

Record observable actions, progress, outcomes, and relevant resource
references. Do not store model chain-of-thought, hidden reasoning, or
private internal thoughts.

## 15. Notifications and Audit

Notifications must use the approved persistence and delivery
architecture.

-   Persist notifications in PostgreSQL.
-   Use SSE for appropriate live updates.
-   Use BullMQ for asynchronous email and notification delivery where
    required.
-   Use Resend for production email delivery and Mailpit for local
    development.
-   Use React Email for email templates.

Critical security notifications must not be disabled by user
preferences.

Audit records are append-only. Do not update or delete audit history
through ordinary application flows.

Record relevant actor, action, resource, Workspace, origin, result, and
timestamp information according to the database design.

Authorization for audit visibility must follow the approved
administrative policy.

## 16. Redis Usage

Use Redis for approved transient and coordination workloads, such as:

-   Rate limiting.
-   BullMQ queues.
-   Presence and heartbeats.
-   Ephemeral coordination.
-   Caching where justified.
-   Distributed locks where justified.

PostgreSQL remains the source of truth for durable business data.

Do not use Redis as the only persistence layer for important user,
Workspace, task, audit, billing, or notification records.

## 17. Validation, Errors, and Observability

Validate external inputs with Zod at trusted boundaries.

Use consistent application error types and map them to
transport-specific responses at the boundary.

Do not leak stack traces, SQL details, secrets, or internal
implementation information to clients.

Use structured logging with the approved logging approach. Include
relevant correlation and execution context where safe.

Never log:

-   Passwords.
-   Access tokens.
-   Refresh tokens.
-   Recovery codes.
-   Private keys.
-   Secret environment values.
-   Sensitive payloads without an approved reason and safeguards.

Errors must be observable without exposing sensitive information.

## 18. Testing Requirements

Tests must cover the behavior and boundaries affected by a change.

Use the approved testing stack:

-   Vitest.
-   React Testing Library.
-   Playwright.
-   MSW where useful.

Include tests for:

-   Domain and application behavior.
-   Authorization decisions.
-   Tenant isolation.
-   Invalid input.
-   Failure paths.
-   MCP authorization and protocol behavior when applicable.
-   Worker retry and idempotency behavior when applicable.
-   UI interactions and accessibility where applicable.

Security-sensitive changes must include negative tests proving that
unauthorized access is rejected.

Do not weaken or remove tests merely to make a change pass.

## 19. Dependency and Abstraction Discipline

Use approved dependencies and established project conventions.

Before introducing a new library, framework, service, or architectural
pattern:

1.  Check whether an approved dependency already solves the need.
2.  Evaluate maintenance, security, compatibility, and operational cost.
3.  Confirm the change is within the approved task.
4.  Request a decision through the planning workflow when it changes an
    approved technology decision.

Avoid:

-   Premature abstractions.
-   Generic frameworks for one use case.
-   Duplicate service layers.
-   Unnecessary wrappers around stable libraries.
-   Circular dependencies.
-   Cross-feature imports that bypass defined boundaries.
-   Large unrelated refactors.

Prefer the simplest design that preserves the project's architectural
boundaries and future maintainability.

## 20. Change Discipline

When implementing an approved task:

-   Modify only files needed for the task.
-   Follow existing naming and formatting conventions.
-   Avoid unrelated cleanup.
-   Do not introduce undocumented behavior.
-   Update relevant tests and documentation.
-   Report deviations from the approved plan.
-   Ask before changing architecture, security boundaries, data
    ownership, or product behavior.

Do not create speculative modules for roadmap phases that have not been
planned.

## 21. Final Rule

Maintain clear boundaries between presentation, application, domain, and
infrastructure.

Reuse application services across web, MCP, and worker entry points.
Enforce authorization server-side. Keep tenant isolation explicit.
Persist durable data in PostgreSQL and use supporting infrastructure
only for its approved purpose.

**Architecture is a project constraint, not an optional style
preference.**
