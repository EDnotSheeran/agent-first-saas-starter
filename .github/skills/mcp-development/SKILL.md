---
name: mcp-development
description: Implement the product's external-agent MCP server, tools, resources, prompts, discovery, sessions, and OAuth authorization while reusing application services and enforcing permissions.
---

# MCP Development

## Product boundary
This product exposes capabilities to external agents through MCP. It does not run models, host an internal agent runtime, orchestrate agents, or manage inference.

Follow `.github/planning/PRD.md`, `.github/planning/DECISIONS.md`, `.github/planning/ARCHITECTURE.md`, and `.github/planning/DATABASE.md`.

## Protocol and transport
- Use the official TypeScript MCP SDK selected by the project.
- Follow the approved MCP transport and protocol decisions; do not introduce a competing transport without an ADR.
- Implement Tools, Resources, and Prompts where they serve the product requirements.
- Support dynamic capability discovery. Discovery visibility is a usability feature, never an authorization boundary.

## Authentication and authorization
- Keep web application authentication separate from MCP OAuth authorization.
- Follow the approved OAuth 2.1 Authorization Code flow with PKCE.
- Validate issuer/client/redirect URI, state, PKCE, scopes, token audience, expiry, and revocation according to the implemented authorization-server design.
- Do not treat a web session cookie as an MCP access token.
- Resolve the user, Workspace, connection, session, and granted scopes from validated server-side credentials.
- Enforce the intersection of user role, connection permissions, resource permissions, and OAuth scopes on every tool/resource operation.
- Never allow a connection to elevate its user's privileges.

## Reuse and execution
- MCP handlers are transport adapters, not business-logic containers.
- Call the same application services used by the web application.
- Establish a trusted `ExecutionContext` with origin `mcp` and validated connection/session identifiers.
- Validate all tool arguments with the project's Zod conventions.
- Return bounded, intentional outputs. Store large durable payloads using the approved RustFS/PostgreSQL design rather than returning unbounded data.

## Sessions and observability
- Keep `AgentConnection`, `AgentSession`, `AgentTask`, and `AgentActivity` conceptually and persistently distinct.
- Persist meaningful activity and task history according to the database design.
- Do not record or expose model hidden reasoning or chain-of-thought. Record observable actions, inputs/outputs as permitted, status, and results.
- Audit security-sensitive operations and support revocation.

## Testing
Test valid and invalid tokens, expired/revoked tokens, invalid scopes, cross-Workspace access, connection permission denial, malformed arguments, oversized outputs, and parity between web and MCP business rules.
