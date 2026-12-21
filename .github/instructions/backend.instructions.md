---
applyTo: src/server/\*\*/\*,src/workers/\*\*/*,src/app/api/**/*,src/features/**/server/**/*,prisma/**/*
---

# Backend Instructions

These instructions define backend implementation rules for the
Agent-First SaaS Starter.

They complement the approved `.github/planning/PRD.md`, `.github/planning/DECISIONS.md`,
`.github/planning/ARCHITECTURE.md`, `.github/planning/DATABASE.md`, and `COPILOT_GOVERNANCE.md`. Follow
the approved task and do not silently change project decisions.

## 1. Backend Principles

-   Keep business rules in application services and domain logic, not
    transport handlers.
-   Enforce authorization on the server for every protected operation.
-   Treat Workspace and Organization boundaries as security boundaries.
-   Validate all untrusted input.
-   Use PostgreSQL as the durable source of truth.
-   Use Redis only for approved transient and coordination workloads.
-   Make asynchronous processing retry-safe and observable.
-   Keep web, MCP, and worker entry points on shared application
    services.
-   Do not expand the scope of an approved task.

Before implementation, inspect the relevant task and documentation. If
the requested behavior conflicts with an approved decision, stop and
request clarification through the planning workflow.

## 2. Server-only Code

Backend code must remain on the server.

-   Use the appropriate server-only conventions for modules that access
    secrets, databases, object storage, or privileged services.
-   Never import Prisma, database credentials, OAuth secrets, storage
    credentials, or server services into Client Components.
-   Do not expose environment variables to the browser unless they are
    explicitly designed to be public.
-   Keep HTTP, MCP, and worker transport concerns at their respective
    boundaries.
-   Do not use browser-provided identity or tenant information as proof
    of authorization.

## 3. Input Validation

Use Zod to validate untrusted input at every trusted boundary,
including:

-   Server Actions.
-   Route Handlers.
-   Webhooks.
-   MCP tool arguments.
-   Queue job payloads.
-   File metadata and upload completion requests.
-   External integration responses when their shape is not guaranteed.

Rules:

-   Define schemas close to the feature or operation that owns the
    input.
-   Prefer explicit schemas over broad `any` or unchecked casts.
-   Infer TypeScript types from schemas where practical.
-   Reject invalid input with consistent application errors.
-   Apply size, length, range, and format limits.
-   Normalize values only when the product rules define normalization.
-   Never trust TypeScript types as runtime validation.

Do not silently coerce ambiguous input into a different meaning.

## 4. Application Services and Use Cases

Implement business operations as application services or use cases.

An application service should:

1.  Receive validated input.
2.  Receive an explicit execution context when identity or tenancy
    matters.
3.  Enforce the relevant authorization policy.
4.  Coordinate domain behavior and repositories.
5.  Use transactions when atomicity is required.
6.  Return a stable application result.

Application services must not depend on:

-   React components.
-   Next.js request or response objects.
-   MCP transport objects.
-   Queue-specific job objects.
-   Browser state.

Transport adapters should translate incoming requests into application
inputs and map application results into transport responses.

The same business operation must be reusable from the web application,
MCP server, and background workers where applicable.

## 5. Execution Context

Use an explicit, validated execution context for operations that depend
on identity, tenancy, or origin.

The conceptual context may include:

-   `userId`
-   `workspaceId`
-   `organizationId`
-   `origin`: `web`, `mcp`, `worker`, or `system`
-   `agentConnectionId`
-   `agentSessionId`

Only populate fields that are available and valid for the current
operation.

Establish the context at trusted server boundaries. Do not construct a
privileged context from untrusted request fields.

For worker and system operations, use explicit, narrowly scoped
identities and permissions. Never use a generic system context to bypass
normal authorization for convenience.

## 6. Authorization and Multi-tenancy

Authorization is mandatory for every protected read and write.

Evaluate the applicable combination of:

-   Authenticated user or authorized system identity.
-   Organization membership.
-   Workspace membership and role.
-   Resource-level permission.
-   Agent connection permission.
-   OAuth scope, when applicable.

Effective MCP permissions must be the intersection of the authenticated
user's permissions, the connection's granted permissions, resource
permissions, and applicable OAuth scopes.

Rules:

-   Enforce access in server-side application services or an equivalent
    trusted policy boundary.
-   Scope tenant-owned repository queries explicitly.
-   Verify Workspace membership before reading or modifying Workspace
    resources.
-   Do not trust a `workspaceId` supplied by the browser or agent
    without checking access.
-   Do not use hidden UI elements or MCP tool discovery as security
    controls.
-   Do not assume resource IDs are secret or unguessable.
-   Include negative tests for cross-Workspace access.
-   Avoid repository methods that access tenant-owned records without an
    explicit authorization context.

A failed authorization check must stop the operation before sensitive
data is returned or changed.

## 7. Authentication and Sessions

Use Better Auth according to the approved authentication decisions.

-   Keep web authentication separate from MCP OAuth authorization.
-   Do not implement a second, parallel web-session system.
-   Use the approved email/password and GitHub flows.
-   Respect email verification requirements.
-   Respect session inactivity and maximum lifetime rules from the PRD.
-   Revoke sessions when required by account security operations.
-   Do not expose password hashes, verification tokens, OTP values,
    recovery codes, or session secrets.
-   Do not weaken two-factor authentication during account recovery.
-   Ensure account deletion revokes active sessions and relevant MCP
    authorizations according to the approved requirements.

Do not modify Better Auth-managed tables or duplicate its entities
without an approved schema decision.

## 8. Database and Prisma 7

Use PostgreSQL with Prisma 7.

Prisma belongs in the infrastructure/persistence layer.

-   Access Prisma through repositories or dedicated persistence
    adapters.
-   Do not query Prisma directly from React components.
-   Avoid Prisma queries scattered through Route Handlers, Server
    Actions, and MCP handlers.
-   Keep persistence models separate from public API contracts.
-   Use explicit foreign keys and database constraints.
-   Use transactions for multi-record operations that must be atomic.
-   Use tenant-scoped queries for Workspace-owned data.
-   Use UTC for persisted timestamps.
-   Follow the approved monetary representation rules.
-   Use migrations for schema changes.

Before a database task:

1.  Inspect the current Prisma schema and migration history.
2.  Check `.github/planning/DATABASE.md`.
3.  Identify data integrity and tenant-isolation implications.
4.  Plan indexes and constraints where needed.
5.  Review the generated migration.
6.  Test migration behavior against the local development database.

Never edit a migration that has already been applied to a shared or
production database. Create a new migration instead.

Do not reset or drop a database containing user data unless the user
explicitly authorizes it and the consequences are clear.

## 9. Transactions and Consistency

Use database transactions when multiple changes must succeed or fail
together.

Examples include:

-   Creating a Workspace and its initial membership.
-   Updating a resource and recording a required audit event.
-   Persisting a business change and its outbox event.
-   Processing a payment webhook and recording its idempotency state.

Keep transactions short. Do not hold database transactions open while
waiting for external network calls.

For workflows involving external services:

1.  Persist the local operation state.
2.  Use an outbox or durable job when required.
3.  Call the external service outside the database transaction.
4.  Persist the result safely.
5.  Handle retries and partial failures explicitly.

Do not assume a database transaction can make an external API call
atomic.

## 10. Transactional Outbox and Events

Use the transactional outbox pattern for events that must not be lost
when a database transaction succeeds.

The business change and outbox record must be persisted in the same
transaction.

Outbox consumers must:

-   Be safe under duplicate delivery.
-   Be idempotent.
-   Handle retries.
-   Record failures.
-   Support controlled reprocessing.
-   Avoid leaking sensitive payloads.

Separate durable business events from ephemeral events such as presence,
heartbeats, and temporary UI updates.

Do not rely on in-memory event emitters or Redis Pub/Sub as the only
durable delivery mechanism.

## 11. Redis and BullMQ

Use Redis for approved workloads:

-   BullMQ queues.
-   Rate limiting.
-   Presence and heartbeat state.
-   Ephemeral coordination.
-   Caching where justified.
-   Distributed locks where justified.

Use BullMQ for background jobs that require durable queue behavior and
retry management.

Job design requirements:

-   Validate job payloads at execution time.
-   Include stable identifiers for deduplication or idempotency when
    appropriate.
-   Define retry and backoff behavior intentionally.
-   Set reasonable timeouts and concurrency.
-   Make failure states observable.
-   Avoid logging sensitive payloads.
-   Do not assume a job executes exactly once.

PostgreSQL remains the source of truth for durable business state.

Do not store important user, Workspace, billing, audit, or task history
only in Redis.

## 12. MCP Backend

Use the official MCP TypeScript SDK and the approved Streamable HTTP
transport.

Keep MCP-specific code in the dedicated MCP boundary.

MCP handlers must:

1.  Authenticate the request.
2.  Validate the OAuth token and applicable scopes.
3.  Establish a trusted execution context.
4.  Validate tool arguments or other protocol input.
5.  Invoke shared application services.
6.  Map results and errors to MCP responses.
7.  Record appropriate activity and audit information.

Implement Tools, Resources, and Prompts according to the approved
product requirements.

Rules:

-   Do not duplicate business logic inside MCP handlers.
-   Do not grant permissions based only on tool discovery.
-   Re-check authorization on every invocation.
-   Keep OAuth 2.1 Authorization Code with PKCE separate from web login
    sessions.
-   Support token expiration and revocation.
-   Do not log access tokens or authorization headers.
-   Avoid returning data outside the authorized Workspace.
-   Keep protocol errors safe and useful without leaking internal
    details.

MCP capabilities must call the same application services and policies
used by the web interface.

## 13. OAuth and External Integrations

Follow the approved OAuth 2.1 architecture for MCP.

-   Validate redirect URIs according to the protocol and client
    registration model.
-   Use PKCE as required.
-   Validate authorization requests.
-   Apply scopes.
-   Enforce token expiration.
-   Support revocation.
-   Protect client secrets and signing material.
-   Avoid placing credentials in URLs or logs.
-   Validate external responses before using them.

For new integrations, isolate provider-specific behavior behind an
appropriate adapter when more than one provider or future substitution
is expected.

Do not introduce a generic integration framework for a single simple
integration without a concrete need.

## 14. File Uploads and RustFS

Use RustFS as the S3-compatible object store.

PostgreSQL stores file metadata and relationships. RustFS stores file
bytes.

Upload flow requirements:

1.  Authenticate the requester.
2.  Authorize access to the target Workspace and operation.
3.  Validate file metadata, size, and allowed content type.
4.  Create a pending upload record when required.
5.  Issue a short-lived presigned URL.
6.  Verify the uploaded object on completion.
7.  Persist the final file state.
8.  Record relevant activity or audit events.

Download flow requirements:

-   Authorize the requester before issuing a download URL.
-   Use short-lived presigned URLs.
-   Do not expose storage credentials.
-   Do not treat an object key as authorization.

Handle incomplete uploads and orphaned objects through a safe cleanup
process.

Do not trust the browser's reported file type as the sole validation.

## 15. Notifications and Email

Follow the approved notification architecture:

-   PostgreSQL for durable notification records.
-   SSE for suitable live updates.
-   BullMQ for asynchronous delivery.
-   Resend for production email.
-   Mailpit for local development.
-   React Email for templates.

Requirements:

-   Critical security notifications cannot be disabled.
-   Email delivery must be retry-safe.
-   Avoid duplicate notifications where idempotency is required.
-   Do not include passwords, OTPs, recovery codes, or secrets in logs.
-   Avoid leaking sensitive account information in messages.
-   Keep delivery failures observable.
-   Respect user preferences for non-critical notification categories.

## 16. Audit Logging

Audit records are append-only.

Record the relevant information defined by the database design, such as:

-   Actor.
-   Action.
-   Resource.
-   Workspace.
-   Origin.
-   Result.
-   Timestamp.

Where relevant, associate the event with an agent connection and
session.

Do not store secrets or unnecessary sensitive payloads in audit records.

Do not update or delete audit history through normal application
operations.

Audit visibility must follow the approved administrative authorization
rules.

## 17. Billing and Webhooks

Billing is Workspace-scoped and uses Mercado Pago as the initial
provider.

-   Keep internal subscription and entitlement models
    provider-independent.
-   Validate webhook authenticity using the provider's documented
    mechanism.
-   Store webhook event identifiers.
-   Process events idempotently.
-   Handle duplicate and out-of-order events.
-   Persist payment and subscription state changes consistently.
-   Do not trust client-side payment status.
-   Enforce entitlements in the backend.
-   Preserve members and data during downgrade.
-   Record relevant billing actions for auditability.

Do not make a feature available solely because the frontend hides or
displays a control.

## 18. Error Handling

Use consistent application errors with meaningful internal categories.

At transport boundaries:

-   Map expected validation errors to safe client responses.
-   Map authorization failures without revealing protected resource
    details.
-   Handle missing resources consistently.
-   Avoid returning stack traces or database internals.
-   Preserve correlation identifiers where appropriate.

Do not swallow errors silently.

Do not return success when a durable operation failed.

For asynchronous jobs, record failures and let the queue retry policy
handle retryable cases.

## 19. Logging and Observability

Use structured logging with the project's approved logging approach.

Include safe context when relevant:

-   Request or correlation ID.
-   User ID.
-   Workspace ID.
-   Origin.
-   Agent connection ID.
-   Agent session ID.
-   Job ID.

Never log:

-   Passwords.
-   OTP values.
-   Recovery codes.
-   Access or refresh tokens.
-   Authorization headers.
-   Private keys.
-   Secret environment values.
-   Full sensitive payment or personal data without an approved need and
    safeguards.

Errors must be observable while sensitive information remains protected.

## 20. Backend Testing

Use Vitest and the approved testing stack.

Add tests appropriate to the change:

-   Unit tests for domain behavior.
-   Application service tests.
-   Repository and persistence tests.
-   Authorization tests.
-   Cross-Workspace isolation tests.
-   Validation tests.
-   Transaction and outbox tests.
-   Queue retry and idempotency tests.
-   MCP protocol and permission tests.
-   Webhook verification and idempotency tests.
-   File upload authorization tests.

For security-sensitive features, test both allowed and denied cases.

Do not mock away the behavior that the test is intended to verify.

Do not claim a test passed unless it was executed successfully.

## 21. Performance and Resource Management

-   Avoid N+1 database access patterns.
-   Select only required database fields.
-   Add indexes based on actual query patterns and constraints.
-   Paginate potentially large result sets.
-   Use bounded concurrency for background jobs.
-   Set timeouts for external calls.
-   Avoid unbounded in-memory processing.
-   Keep database transactions short.
-   Use caching only when invalidation and authorization implications
    are understood.

Do not add caching to sensitive tenant data without a clear tenant-aware
cache key and invalidation strategy.

## 22. Backend Change Discipline

For each approved task:

-   Modify only the required backend areas.
-   Follow existing module conventions.
-   Include migrations only when needed.
-   Add or update tests.
-   Update documentation when behavior or operations change.
-   Report commands actually executed and their results.
-   Report skipped validations and reasons.
-   Ask before changing approved dependencies, architecture,
    authorization policy, or data ownership.

Do not implement future roadmap phases speculatively.

## 23. Final Rule

Backend code is a trusted security boundary.

Validate inputs, establish trusted execution context, enforce
authorization, isolate tenant data, preserve durable state, make
asynchronous work idempotent, and keep transport handlers separate from
business logic.

**No backend operation may rely on the frontend or MCP client to enforce
security.**
