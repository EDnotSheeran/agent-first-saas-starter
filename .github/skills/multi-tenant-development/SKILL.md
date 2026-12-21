---
name: multi-tenant-development
description: Implement and review Workspace and Organization isolation, membership, roles, resource ownership, and authorization. Use for any feature that reads or changes tenant-scoped data.
---

# Multi-Tenant Development

## Source of truth
Follow `.github/planning/PRD.md`, `.github/planning/DATABASE.md`, `.github/planning/DECISIONS.md`, and `.github/planning/ARCHITECTURE.md`. Ask when requirements are ambiguous.

## Core invariants
- Every tenant-owned resource must have an explicit, validated Workspace association.
- Never infer tenant access from a user ID alone.
- Resolve the active Workspace from trusted server-side session/context and verify membership and status on every operation.
- Never trust `workspaceId`, `organizationId`, role, owner, or permission values supplied by the browser or MCP client without server-side validation.
- Do not use a polymorphic `ownerId` as a substitute for explicit ownership relationships.
- Queries, mutations, background jobs, file operations, search, exports, and real-time subscriptions must enforce tenant boundaries.

## Authorization
Authorization is server-side and deny-by-default. Evaluate all applicable dimensions:
1. authenticated user and session;
2. organization/workspace membership and role;
3. resource-level permission;
4. origin and, for MCP, connection-specific permission and OAuth scopes.

An MCP connection must never elevate the connected user's privileges. Effective access is the intersection of the user's permissions, connection permissions, resource permissions, and granted scopes.

Use the approved roles `OWNER`, `ADMIN`, `MEMBER`, and `VIEWER` where applicable. Do not invent role semantics; consult the PRD and ADRs.

## Implementation checklist
- Validate input with the project's Zod conventions.
- Establish trusted execution context before application logic.
- Scope repository operations by Workspace and verify resource membership.
- Check authorization before returning existence-sensitive details where appropriate.
- Apply the same business authorization to web, MCP, and worker entry points.
- Use transactions for membership changes, transfers, invitations, and related audit/outbox records.
- Record security-relevant actions in append-only audit history.
- Ensure cache keys and background-job payloads cannot cross tenant boundaries.
- For file storage, authorize metadata and object access; use short-lived presigned URLs and validate upload completion.
- For sharing, private access is the default. Public links remain disabled by default and require hashed random tokens, expiry, and revocation.

## Required tests
Include positive and negative tests:
- user in Workspace A cannot read or mutate Workspace B data;
- viewer cannot perform write operations;
- revoked/removed membership loses access;
- MCP connection cannot exceed user or connection permissions;
- guessed resource IDs do not bypass tenant checks;
- jobs and subscriptions remain scoped to the intended Workspace.

Never rely on UI filtering, obscured identifiers, tool-discovery hiding, or client-side role checks as security controls.
