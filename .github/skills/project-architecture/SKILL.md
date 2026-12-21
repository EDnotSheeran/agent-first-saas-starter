---
name: project-architecture
description: Apply the approved Agent-First SaaS architecture, architectural boundaries, module organization, and execution-context conventions. Use when planning or changing application structure, modules, services, integrations, or cross-cutting concerns.
---

# Project Architecture

## Source of truth
Read and follow `.github/planning/ARCHITECTURE.md`, `.github/planning/PRD.md`, and `.github/planning/DECISIONS.md`. These approved documents override generic preferences and this skill. If they conflict or are incomplete, stop and ask the Project Planner/user rather than silently deciding.

## Architectural baseline
- Use a modular full-stack Next.js application with separately deployable worker processes only where required.
- Keep clear Presentation, Application, Domain, and Infrastructure responsibilities.
- Domain logic must not depend on frameworks, databases, queues, or external providers.
- Keep abstractions proportional to actual needs; avoid speculative frameworks and empty modules.
- Organize code by feature/capability. Create directories when real code requires them, not preemptively.
- Reuse application services across web entry points, MCP tools, and workers. Do not duplicate business rules in transports.

## Next.js boundaries
- Prefer Server Components by default.
- Use Client Components only for interactive browser behavior.
- Keep Route Handlers and Server Actions thin: validate input, establish trusted context, call application services, and translate results.
- Never treat a hidden UI element or client-side check as authorization.

## Execution context
For operations that need caller and tenant context, use the project's established `ExecutionContext` concept. It may include user, workspace, organization, origin (`web`, `mcp`, `worker`, `system`), agent connection, and agent session identifiers. Do not trust client-supplied context; derive and validate it at the server boundary.

## Persistence and infrastructure
- Access Prisma through repositories/persistence boundaries rather than scattering queries across UI and transport code.
- Keep transaction boundaries explicit.
- Use the Transactional Outbox for durable side effects that must follow database commits.
- Keep ephemeral presence/heartbeat state separate from durable business records.
- Store file metadata in PostgreSQL and file bytes in the approved S3-compatible RustFS storage.
- Run background jobs in worker processes; do not hide long-running work in request handlers.

## Change discipline
Before changing architecture:
1. Identify the relevant ADR and approved requirement.
2. Explain the boundary affected and why.
3. Consider tenant isolation, authorization, observability, and tests.
4. Prefer the smallest coherent change.
5. Update documentation/ADRs only through the project's approved planning process.

Do not introduce an AI inference runtime, internal autonomous-agent runtime, model management, or orchestration platform. The product serves external agents through MCP; it is not an agent runtime.
