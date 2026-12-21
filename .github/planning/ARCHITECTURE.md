# ARCHITECTURE.md

**Project:** Agent-First SaaS Starter\
**Version:** 0.1.0\
**Status:** Approved

## 1. Purpose

This document defines the technical architecture and internal
organization of the Agent-First SaaS Starter.

Its purpose is to establish a consistent, modular, and scalable
structure that allows humans and external agents to interact with the
same resources and business rules.

The architecture must prioritize:

-   Clear separation of responsibilities.
-   Reuse of business rules between the frontend and MCP.
-   Security and multi-tenant isolation.
-   Business-domain modularity.
-   Ease of maintenance and evolution.
-   AI-assisted development.
-   Self-hosted and reproducible infrastructure with Docker.

This document complements `PRD.md` and `DECISIONS.md`.

------------------------------------------------------------------------

# 2. Architecture overview

The application will be organized as a full-stack modular monolith, with
independent supporting processes for asynchronous tasks and
infrastructure.

The modular monolith will be responsible for business rules,
authentication, authorization, APIs, the web interface, and the MCP
server.

Supporting services will be used when independent processing is needed,
such as workers, file storage, and real-time communication.

## 2.1 Main components

``` text
                    HUMAN USERS
                         |
                         v
                  NEXT.JS WEB APP
                         |
                         v
                  APPLICATION LAYER
                         |
          +--------------+--------------+
          |              |              |
          v              v              v
      SERVICES       AUTHORIZATION    VALIDATION
          |              |              |
          +--------------+--------------+
                         |
                  DOMAIN / BUSINESS
                       LOGIC
                         |
             +-----------+-----------+
             |                       |
             v                       v
        REPOSITORIES             EVENT OUTBOX
             |                       |
             v                       v
        POSTGRESQL                 BULLMQ
                                     |
                                     v
                                   WORKERS


                    EXTERNAL AGENTS
                         |
                         v
                    MCP SERVER
                         |
                  OAUTH AUTHORIZATION
                         |
                         v
                  APPLICATION LAYER
                         |
                  SAME SERVICES
                  AND BUSINESS RULES


          REDIS          RUSTFS         REALTIME
           |               |               |
        Presence       Object Storage   WebSockets
        Queues         File Payloads    SSE
        Cache                           Collaboration
```

The diagram represents the main responsibility boundaries, not
necessarily separate processes or containers for every component.

## 2.2 Fundamental principle

The frontend and MCP agents must not implement independent business
rules.

Both access the same application layer and domain services.

Example:

-   A user creates a document through the frontend.
-   An agent creates a document through an MCP tool.
-   Both use the same creation service.
-   Both go through the same validations, permissions, and business
    rules.
-   Both generate the required events and audit records.

MCP will not be an alternative API with its own rules.

------------------------------------------------------------------------

# 3. Architectural organization

## 3.1 Modular monolith

The application will initially be a modular monolith.

This means:

-   A single main Next.js project.
-   Domains organized into independent modules.
-   Services and business rules separated from interfaces.
-   Communication between modules through explicit contracts.
-   Shared infrastructure provided through central modules.
-   The ability to extract independent services in the future when there
    is a demonstrated need.

Microservices will not be created from the beginning.

The logical separation of modules must allow independent evolution
without introducing premature operational complexity.

## 3.2 Responsibility layers

The application must follow these layers:

### Presentation Layer

Responsible for user interaction.

Includes:

-   Next.js pages and layouts.
-   React components.
-   Forms.
-   Visual state.
-   Navigation.
-   Server Actions.
-   Route Handlers.

It must not contain complex business rules.

### Application Layer

Responsible for coordinating use cases.

Includes:

-   Application services.
-   Orchestration of operations across domains.
-   Workspace context verification.
-   Authorization.
-   Transactions.
-   Event publication.
-   Coordination between repositories and services.

It is the main entry point for system operations.

### Domain Layer

Responsible for business rules.

Includes:

-   Domain entities and concepts.
-   Rules and invariants.
-   Business policies.
-   Domain-level validations.
-   Contracts required for domain operations.

It must not directly depend on React components, Next.js routes, or HTTP
transport details.

### Infrastructure Layer

Responsible for technical integrations.

Includes:

-   Prisma.
-   PostgreSQL.
-   Redis.
-   BullMQ.
-   RustFS.
-   Resend.
-   External integrations.
-   Concrete storage implementations.
-   Infrastructure adapters.

Infrastructure implements contracts used by higher-level layers.

## 3.3 Dependency rule

The preferred dependency direction is:

``` text
Presentation
     |
     v
Application
     |
     v
Domain

Infrastructure ---> Implements required contracts
```

The domain must not depend on specific infrastructure.

The application layer may use infrastructure contracts and services
through explicit abstractions.

Clean Architecture does not need to be applied rigidly, nor does every
function need an interface. Abstractions should exist when they provide
real benefits, such as provider isolation, testability, or replaceable
implementations.

------------------------------------------------------------------------

# 4. Directory structure

Application code will live inside `src/`.

Tool configuration and infrastructure files will remain at the
repository root.

Proposed initial structure:

``` text
project-root/
│
├── .github/
│   ├── agents/
│   │   ├── project-planner.agent.md
│   │   └── AGENT-git.agent.md
│   │
│   ├── instructions/
│   │   ├── architecture.instructions.md
│   │   ├── backend.instructions.md
│   │   ├── frontend.instructions.md
│   │   └── git-workflow.instructions.md
│   │
│   ├── skills/
│   │   └── project-planner/
│   │
│   ├── tasks/
│   │
│   └── workflows/
│
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
│
├── public/
│
├── docker/
│   ├── caddy/
│   ├── postgres/
│   ├── redis/
│   └── rustfs/
│
├── scripts/
│
├── src/
│   │
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (dashboard)/
│   │   ├── api/
│   │   ├── layout.tsx
│   │   └── ...
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── shared/
│   │   └── layout/
│   │
│   ├── features/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── organizations/
│   │   ├── workspaces/
│   │   ├── mcp/
│   │   ├── agent-connections/
│   │   ├── agent-sessions/
│   │   ├── agent-activity/
│   │   ├── agent-tasks/
│   │   ├── agent-navigation/
│   │   ├── presence/
│   │   ├── realtime/
│   │   ├── files/
│   │   ├── documents/
│   │   ├── sharing/
│   │   ├── notifications/
│   │   ├── audit/
│   │   ├── billing/
│   │   ├── entitlements/
│   │   ├── feature-flags/
│   │   ├── search/
│   │   ├── onboarding/
│   │   └── dashboard/
│   │
│   ├── hooks/
│   ├── lib/
│   ├── server/
│   │   ├── auth/
│   │   ├── authorization/
│   │   ├── database/
│   │   ├── events/
│   │   ├── queue/
│   │   ├── storage/
│   │   ├── email/
│   │   ├── observability/
│   │   └── security/
│   │
│   ├── workers/
│   │
│   ├── types/
│   │
│   └── middleware.ts
│
├── tests/
│   ├── integration/
│   ├── e2e/
│   └── fixtures/
│
├── .env.example
├── docker-compose.yml
├── docker-compose.prod.yml
├── Dockerfile
├── next.config.ts
├── package.json
├── tsconfig.json
└── ...
```

This structure is an initial reference. Directories should only be
created when they are needed.

Do not create empty files or modules in advance just to reproduce the
diagram.

------------------------------------------------------------------------

# 5. Feature organization

Each business domain must live under `src/features/`.

Features should contain their own components, services, validations, and
specific types.

Reference structure:

``` text
src/features/documents/
│
├── components/
│   ├── document-editor.tsx
│   └── document-list.tsx
│
├── actions/
│   └── document.actions.ts
│
├── services/
│   └── document.service.ts
│
├── repositories/
│   └── document.repository.ts
│
├── schemas/
│   └── document.schema.ts
│
├── types/
│   └── document.types.ts
│
├── hooks/
│   └── use-documents.ts
│
└── index.ts
```

Not every feature needs all these directories.

### Rules

1.  Feature-specific components belong inside the feature.
2.  Application services and business rules must not live in React
    components.
3.  Actions and Route Handlers must be entry-point adapters, not places
    to centralize business rules.
4.  Repositories are responsible for persistent data access.
5.  Schemas validate inputs and formats.
6.  Feature-specific types belong to the feature.
7.  Truly shared code may live in `components/shared`, `lib`, or central
    modules.
8.  A feature must not directly access another feature's internal
    repository.
9.  Communication between features must happen through services or
    public contracts.
10. Do not create generic abstractions merely to reduce a few lines of
    code.

------------------------------------------------------------------------

# 6. Next.js route organization

Routes will use Route Groups to separate experiences without changing
URLs.

Reference structure:

``` text
src/app/
│
├── (auth)/
│   ├── login/
│   ├── register/
│   ├── forgot-password/
│   └── verify-email/
│
├── (dashboard)/
│   ├── dashboard/
│   ├── settings/
│   ├── agents/
│   ├── documents/
│   └── ...
│
├── api/
│   ├── auth/
│   ├── mcp/
│   ├── webhooks/
│   └── ...
│
├── layout.tsx
└── page.tsx
```

Routes must remain small and delegate operations to their respective
features.

Do not place business rules directly in `page.tsx`, `layout.tsx`, or
Route Handler files.

------------------------------------------------------------------------

# 7. Application layer and services

Application services will be the central point for executing use cases.

Examples:

``` text
DocumentService
  ├── createDocument()
  ├── updateDocument()
  ├── deleteDocument()
  └── getDocument()

AgentConnectionService
  ├── createConnection()
  ├── revokeConnection()
  ├── updatePermissions()
  └── listConnections()

WorkspaceService
  ├── createWorkspace()
  ├── updateWorkspace()
  ├── transferResource()
  └── validateMembership()
```

These names are organizational examples, not definitive contracts.

### Service rules

-   Validate the execution context.
-   Validate authorization.
-   Apply business rules.
-   Control transactions when necessary.
-   Use repositories for persistence.
-   Record auditing when applicable.
-   Emit domain or application events when necessary.
-   Return typed results.
-   Do not depend on the transport used to invoke the service.

Services must be reusable by the frontend, MCP, workers, and internal
integrations.

------------------------------------------------------------------------

# 8. MCP Server

The MCP Server will be an entry interface independent of the web
interface, but integrated with the same application layer.

## 8.1 Responsibilities

-   Expose Tools, Resources, and Prompts.
-   Authenticate MCP clients.
-   Validate tokens and scopes.
-   Resolve user, connection, and Workspace.
-   Discover available tools.
-   Validate permissions.
-   Execute application services.
-   Record activities and audit events.
-   Return structured results.

## 8.2 Internal organization

``` text
src/features/mcp/
│
├── auth/
├── server/
├── transport/
├── tools/
│   ├── workspace/
│   ├── documents/
│   ├── files/
│   └── agents/
│
├── resources/
├── prompts/
├── discovery/
├── schemas/
└── services/
```

The final structure must evolve with the tools and domains.

## 8.3 Domain-specific tools

MCP tools must be organized by business context.

Examples:

-   `documents.create`
-   `documents.update`
-   `documents.search`
-   `files.upload`
-   `files.list`
-   `workspace.get_context`
-   `agent.report_activity`
-   `agent.report_task_progress`
-   `agent.navigate_to_resource`

These names are illustrative. The definitive contract will be
established during the implementation of each feature.

Avoid overly generic tools, such as `execute_action`, that do not
provide sufficient context.

## 8.4 Security

Every MCP call must:

1.  Validate the token.
2.  Resolve the user's identity.
3.  Resolve the agent connection.
4.  Resolve the Workspace.
5.  Validate OAuth scopes.
6.  Validate connection permissions.
7.  Validate resource permissions.
8.  Execute the application service.
9.  Record the operation when applicable.

The MCP client must not provide an arbitrary user identifier to execute
operations on behalf of another person.

------------------------------------------------------------------------

# 9. Authentication and authorization

Authentication will be centralized in `src/server/auth/`.

Authorization will be centralized in `src/server/authorization/`.

Responsibilities:

### Authentication

-   Identify the user.
-   Manage sessions.
-   Validate authentication.
-   Resolve login providers.
-   Manage authentication factors.

### Authorization

-   Validate roles.
-   Validate permissions.
-   Validate Workspace access.
-   Validate resource access.
-   Validate MCP connection permissions.
-   Apply access policies.

Authorization must be explicit and executed on the server.

Do not rely solely on visual checks in the frontend to protect
functionality.

------------------------------------------------------------------------

# 10. Multi-tenancy and execution context

Every operation involving Workspace resources must have an explicit
context.

The context must identify:

-   Responsible user.
-   Active Workspace.
-   Related organization, when applicable.
-   Operation origin.
-   MCP connection, when applicable.
-   Agent session, when applicable.

Conceptual example:

``` ts
type ExecutionContext = {
  userId: string;
  workspaceId: string;
  organizationId?: string;
  origin: "web" | "mcp" | "worker" | "system";
  agentConnectionId?: string;
  agentSessionId?: string;
};
```

The definitive type must be established during implementation.

### Rules

-   Do not trust a client-provided `workspaceId` without validation.
-   Resolve the Workspace from the identity and authorized context.
-   Validate membership and permissions in every operation.
-   Do not allow cross-Workspace access.
-   Workers must receive explicit and validated context.
-   System operations must have their own execution identity.

------------------------------------------------------------------------

# 11. Database and repositories

PostgreSQL access will use Prisma.

Data access must be concentrated in repositories or persistence modules.

### Rules

-   Do not use Prisma directly in React components.
-   Avoid spreading Prisma queries across Route Handlers and Server
    Actions.
-   Queries must respect Workspace boundaries.
-   The application layer must control transactions involving multiple
    operations.
-   Do not expose internal Prisma models directly as public API
    contracts.
-   Avoid generic repositories that hide domain semantics.

The detailed model of entities, indexes, relationships, and constraints
will be defined in `DATABASE.md`.

------------------------------------------------------------------------

# 12. Event system

The architecture will use events to decouple operations that do not need
to happen within the same request.

## 12.1 Categories

**Persistent events:**

-   Document creation.
-   Important changes.
-   Permission changes.
-   Billing events.
-   Important notifications.
-   Audit events when applicable.

**Ephemeral events:**

-   Presence.
-   Heartbeats.
-   Cursors.
-   Typing indicators.
-   Transient UI updates.

## 12.2 Persistent event flow

``` text
Application Service
       |
       v
PostgreSQL Transaction
       |
       +---- Business Data
       |
       +---- Outbox Event
                    |
                    v
               BullMQ Worker
                    |
          +---------+---------+
          |         |         |
          v         v         v
      Notification Email   Other Jobs
```

Business data and the Outbox event must be written in the same
transaction.

Asynchronous processing must be idempotent.

------------------------------------------------------------------------

# 13. Workers

Workers will run separately from the web process.

Possible responsibilities:

-   Sending emails.
-   Processing notifications.
-   Processing Outbox events.
-   Cleaning up incomplete uploads.
-   File processing.
-   Long-running operations.
-   Maintaining expired data.

Workers must reuse application services whenever they execute business
rules.

Do not duplicate business rules inside jobs.

Each job must have:

-   A validated payload.
-   A traceable identifier.
-   A retry policy.
-   Idempotency when necessary.
-   Failure handling.
-   Structured logs.

------------------------------------------------------------------------

# 14. File storage

The `files` module will be responsible for file operations.

RustFS will be used as object storage.

Upload flow:

``` text
Browser
   |
   | Request upload authorization
   v
Next.js Application
   |
   | Validate user, Workspace and permissions
   v
RustFS Presigned URL
   |
   | Direct upload
   v
RustFS
   |
   | Confirm upload
   v
Next.js Application
   |
   | Save metadata
   v
PostgreSQL
```

### Rules

-   The client must never receive permanent RustFS credentials.
-   Presigned URLs must have limited validity.
-   Validate extension, MIME type, and size.
-   Validate authorization before generating URLs.
-   Confirm the upload before marking the file as available.
-   Clean up incomplete uploads.
-   Downloads must respect permissions and sharing rules.

The file module will provide reusable services for other features.

Do not turn all storage access into a generic MCP tool.

------------------------------------------------------------------------

# 15. Real-time and presence

The `realtime` module will be responsible for real-time communication
infrastructure.

Other modules will use its services through defined contracts.

### Responsibilities

-   WebSocket connections.
-   SSE connections.
-   User presence.
-   Agent presence.
-   Heartbeats.
-   Event publishing.
-   Connection recovery and reconnection.

### Presence

Redis will be used to store temporary presence data with TTL.

The absence of a heartbeat must cause presence to expire automatically.

### Collaboration

Yjs will only be used for resources that require shared editing.

Collaborative state and persistent business history will have different
responsibilities.

------------------------------------------------------------------------

# 16. Security

The architecture must apply security at every layer.

Fundamental rules:

-   Authentication is required for private resources.
-   Server-side authorization.
-   Workspace isolation.
-   Input validation with Zod.
-   Abuse protection and rate limiting.
-   Session and token protection.
-   Secrets exclusively in environment variables or secure mechanisms.
-   Protection against sensitive data exposure.
-   Auditing of relevant operations.
-   Permission validation for every MCP tool.
-   Access policies for files and sharing.
-   Security headers and CSP.
-   Logs without sensitive information.

Security must not depend exclusively on instructions sent to AI agents.

------------------------------------------------------------------------

# 17. Observability

The architecture must allow operations to be traced end to end.

Planned tools:

-   Pino: structured logs.
-   Sentry: errors.
-   OpenTelemetry: instrumentation.
-   Prometheus: metrics.
-   Loki: centralized logs.
-   Tempo: traces.
-   Grafana: visualization.

Whenever possible, use correlation identifiers to connect:

-   HTTP request.
-   Service execution.
-   MCP call.
-   BullMQ job.
-   Outbox event.
-   Notification.
-   Audit record.

Do not log tokens, passwords, OTPs, or sensitive payloads.

------------------------------------------------------------------------

# 18. Testability

The architecture must allow business rules to be tested without relying
on real infrastructure whenever possible.

### Unit tests

-   Domain services.
-   Authorization rules.
-   Validators.
-   Transformations.
-   Business rules.

### Integration tests

-   Repositories.
-   PostgreSQL.
-   Transactions.
-   Redis.
-   Queues.
-   Storage.
-   Authentication.
-   MCP.

### E2E tests

-   Authentication flows.
-   Workspaces.
-   Permissions.
-   Main features.
-   Agent flows.
-   Collaboration.
-   Sharing.

MCP tests must use clients and test tools compatible with the official
SDK, without depending on model inference.

------------------------------------------------------------------------

# 19. Implementation conventions

1.  TypeScript Strict is mandatory.
2.  Avoid `any`; justify exceptions.
3.  Validate external inputs with Zod.
4.  Prefer small functions with clear responsibilities.
5.  Avoid excessively large components.
6.  Avoid business logic in components.
7.  Avoid circular dependencies between features.
8.  Do not directly access other features' internal repositories.
9.  Do not create abstractions without a concrete need.
10. Use clear and consistent names.
11. Keep public contracts explicit.
12. Do not duplicate rules between the frontend and MCP.
13. Handle errors in a typed and consistent manner.
14. Do not ignore asynchronous operation errors.
15. Do not log sensitive information.

------------------------------------------------------------------------

# 20. Architecture evolution

The architecture must evolve gradually.

Microservices, new providers, new persistence mechanisms, and new
abstractions should only be introduced when there is a demonstrated
technical need.

A significant architectural change must:

1.  Be identified and documented.
2.  Go through the planning process.
3.  Evaluate its impact on existing modules.
4.  Evaluate data migration and compatibility.
5.  Update `DECISIONS.md` when an approved decision changes.
6.  Update this document.
7.  Wait for approval before implementation.

**Final rule:** The frontend, MCP, workers, and integrations are
different entry points to the same platform. Business rules,
authorization, and data isolation must remain centralized and
consistent.
