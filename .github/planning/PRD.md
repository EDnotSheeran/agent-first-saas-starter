# PRD --- Product Requirements Document

**Project:** Agent-First SaaS Starter\
**Version:** 0.1.0\
**Status:** Approved\
**Target location in repository:** `.github/PRD.md`

------------------------------------------------------------------------

## 1. Product vision

This project is a reusable, multi-tenant SaaS starter built around an
Agent-First architecture.

Its main differentiator is enabling external AI agents to operate the
application through MCP (Model Context Protocol), while human users can
visually monitor their activities, interact with the same resources, and
collaborate in real time.

The application will not include its own AI runtime. Models, reasoning,
and agent autonomy will be the responsibility of external clients such
as GitHub Copilot, Claude Code, Cursor, and other compatible clients.

The platform will provide:

-   A visual interface for human users.
-   An MCP server for external agents.
-   Authentication and authorization.
-   Workspace and organization management.
-   Real-time collaborative features.
-   Agent task and activity history.
-   Security, auditing, and access control.
-   Billing and entitlement infrastructure.

## 2. Goals

### 2.1 Primary goals

1.  Create a reusable foundation for building different SaaS products.
2.  Adopt an Agent-First architecture from the beginning.
3.  Allow external agents to operate features through MCP.
4.  Allow humans to monitor and participate in agent activities.
5.  Support multiple users, organizations, and Workspaces.
6.  Ensure isolation and authorization for every operation.
7.  Provide a modern, customizable, responsive visual experience.
8.  Prefer self-hosted infrastructure whenever practical.

### 2.2 Out of scope

-   Hosting or running AI models.
-   Managing inference providers.
-   Charging for token consumption.
-   Implementing native autonomous agents.
-   Controlling agent reasoning or chain-of-thought.
-   Implementing a central agent orchestrator.
-   Duplicating approval mechanisms already provided by AI clients.

## 3. Agent-First architecture

MCP will be a mandatory, central part of the platform.

External agents will be able to discover and execute features through:

-   Tools.
-   Resources.
-   Prompts.
-   Dynamic tool discovery.
-   Workspace and permission context.

MCP tools must reuse the same services and business rules used by the
web interface.

No important feature should exist exclusively in the web interface
without evaluating how it can also be appropriately exposed to agents.

### 3.1 External clients

Examples of compatible clients:

-   GitHub Copilot.
-   Claude Code.
-   Cursor.
-   Codex.
-   Other MCP-compatible clients.

### 3.2 Agent identity

Each agent may have:

-   A customizable name.
-   An avatar.
-   An identification color.
-   A description.
-   An originating client.
-   A model reported by the client, when available.
-   An associated Workspace.
-   A responsible user.
-   Independent sessions.

Visual identity will be separate from technical identity.

### 3.3 Agent activities

The application will record observable activities only.

Examples:

-   Tools executed.
-   Resources accessed.
-   Resources modified.
-   Results.
-   Errors.
-   Duration.
-   Session and originating client.

Internal model thoughts or chain-of-thought will not be stored.

## 4. Users and authentication

### 4.1 Initial providers

-   Email and password.
-   GitHub OAuth.

Google OAuth is planned for a future implementation.

### 4.2 Email registration

Required fields:

-   Name.
-   Email.
-   Password.

The username will be generated automatically from the provided name.

Example:

-   Name: John Smith.
-   Username: john.smith.
-   Workspace: john.smith's Workspace.

A numeric suffix will be added in case of a collision.

The username must be globally unique and may be changed later.

### 4.3 GitHub registration

Users may create an account through GitHub.

They may subsequently set a password in account settings and use both
GitHub login and email/password login.

### 4.4 Account linking

If an account was created using email and password, a later GitHub login
with the same verified email must link the provider to the existing
account rather than create another user.

Conflicts or unverified identities must require additional verification.

The account's primary email address will be immutable.

### 4.5 Email verification

Email verification is mandatory before access to the application is
granted.

A six-digit OTP code will be used.

### 4.6 Two-factor authentication

Optional 2FA will be provided through TOTP and will be compatible with
authenticator applications.

Single-use recovery codes will also be provided.

### 4.7 Account recovery

-   Password recovery through an OTP sent by email.
-   Users with 2FA enabled must also prove the second factor or provide
    a recovery code.
-   Password recovery must not automatically disable 2FA.

### 4.8 Sessions

Users will be able to:

-   View active sessions.
-   Inspect device, browser, and approximate location.
-   Revoke individual sessions.
-   Revoke all other sessions.
-   Receive notifications about new sign-ins.

Defined expiration periods:

-   Inactivity: seven days.
-   Maximum lifetime: thirty days.
-   Logout: immediate revocation.

MCP connections must respect access revocation.

### 4.9 Account deletion

Account deletion will be immediate after:

1.  The user requests deletion.
2.  A six-digit OTP is sent to the registered email address.
3.  The user enters the code and the server validates it.

The operation will revoke sessions and MCP connections and process
related data in accordance with applicable legal retention obligations.

### 4.10 Bot protection

Cloudflare Turnstile will be used together with Redis rate limiting and
mandatory server-side validation.

## 5. Profile and customization

The profile will include:

-   Display name.
-   Username.
-   Avatar.
-   Read-only email address.
-   Language.
-   Region.
-   Time zone.

### 5.1 Appearance

The system must support:

-   Light.
-   Dark.
-   System.
-   Predefined palettes.
-   Primary color customization.
-   Color token customization.
-   Preparation for custom themes.
-   Future expansion of visual options.

Additional preferences may include density, border radius, animations,
and accessibility.

### 5.2 Avatars

Avatar sources:

-   Built-in photo collection.
-   Illustrated avatars.
-   AI-generated avatars, in a future phase.
-   User uploads.
-   Automatic initials.

Technical categories: `system`, `uploaded`, and `generated`.

Users will have one active avatar, with the possibility of expanding to
a personal avatar collection in the future.

## 6. Workspaces and organizations

### 6.1 Personal Workspace

Every user will automatically receive a personal Workspace after email
verification.

Its initial name will be:

`%USERNAME%'s Workspace`

The user will be its owner.

The personal Workspace will remain available independently of the user's
membership in organizations.

### 6.2 Organizations

-   Users may belong to multiple organizations.
-   Each organization will have an explicitly associated Workspace.
-   Resources will belong to a Workspace.
-   Organizations will use the Better Auth Organization plugin to manage
    members and invitations.

### 6.3 Roles

-   `OWNER`: full control.
-   `ADMIN`: member and settings administration.
-   `MEMBER`: creation and editing according to permissions.
-   `VIEWER`: read-only access.

Authorization will combine RBAC with resource-specific permissions.

### 6.4 Invitations

-   Invitations sent by email.
-   Seven-day expiration.
-   Owners and Admins may invite members.
-   Role assigned in the invitation.
-   Invitations may be revoked.
-   Acceptance is required before joining.

### 6.5 Limits

Limits will be controlled by Entitlements associated with plans.

They may include members, storage, and premium features.

In case of a downgrade:

-   Members will not be removed automatically.
-   Data will not be deleted automatically.
-   New invitations will be blocked while the limit is exceeded.
-   Administrators will receive warnings.
-   Features exceeding plan limits may be restricted.

### 6.6 Resource transfers

Transfers between Workspaces will be supported, subject to permission,
limit, and relationship validation.

Transfers must be recorded in the audit log.

Transfer and sharing are distinct operations.

## 7. Sharing

Three sharing modes:

1.  Private: owner and explicitly authorized people.
2.  Shared: specific users with read or edit access.
3.  Public link: access through a secure tokenized URL.

Public links must have:

-   Disabled-by-default behavior.
-   Random, unpredictable tokens.
-   Hash-only token storage.
-   Configurable expiration.
-   Revocation support.
-   Explicit read or edit permissions.

All operations must validate authorization on the server.

## 8. Real-time collaboration

The platform will support collaboration between human users and agents.

Features:

-   User and agent presence.
-   Avatars and activity indicators.
-   Cursors.
-   Selections.
-   Editing indicators.
-   Contextual navigation.
-   Element highlighting.
-   Collaborative synchronization.

Planned technologies:

-   WebSockets.
-   SSE.
-   Redis.
-   Yjs.
-   Tiptap for collaborative documents.

Yjs will only be used for resources that require collaborative
synchronization.

## 9. Agent tasks and activities

Three separate entities will be maintained:

-   `AgentTask`: a unit of work.
-   `AgentActivity`: observable steps and actions.
-   `AgentSession`: an agent connection and session.

A task may contain multiple activities and be associated with a specific
session.

History will persist while the Workspace exists, subject to deletion and
retention policies.

Metadata will be stored in PostgreSQL. Large payloads and results may be
stored in RustFS.

## 10. MCP connections

A dedicated agent connections management page will be provided.

Users will be able to:

-   View connections.
-   Add connections.
-   Customize agent identities.
-   Inspect sessions.
-   View last activity.
-   Revoke connections.
-   Manage permissions.

Permissions will combine:

1.  The user's role.
2.  Connection-specific permissions.
3.  Resource permissions.

Effective authorization must never exceed the privileges of the
responsible user.

### 10.1 MCP OAuth

MCP authorization will use OAuth 2.1 Authorization Code + PKCE.

Web authentication and MCP authorization will be independent mechanisms.

The flow must follow the official MCP specifications, including token
protection and metadata discovery.

The Better Auth integration must account for the fact that the MCP
server will need to implement the Authorization Server responsibilities
required by the protocol.

## 11. Notifications

### 11.1 In-app notifications

Categories:

-   Organization.
-   Sharing.
-   Collaboration.
-   Agents.
-   System.

Features:

-   Persistent history.
-   Read and unread states.
-   Archiving.
-   Per-user preferences.
-   Real-time delivery through SSE.

### 11.2 Security notifications

Events:

-   New sign-in.
-   2FA activation and deactivation.
-   GitHub linking and unlinking.
-   Password creation or change.
-   Password recovery.
-   Account deletion.
-   Suspicious events.

Critical security notifications cannot be disabled.

## 12. Audit logging

A centralized, append-only audit system.

It will record:

-   Authentication events.
-   Security changes.
-   Resource creation, editing, and deletion.
-   Transfers.
-   Permissions.
-   Members and invitations.
-   Sharing.
-   Subscriptions.
-   MCP operations.
-   Workspace settings.

Each event will include actor, action, resource, Workspace, origin,
result, and timestamp.

Audit log visibility will be limited to Owners and Admins.

## 13. Search and Command Menu

The application will provide global search accessible through `Ctrl + K`
and `Cmd + K`.

Categories:

-   Workspaces.
-   Organizations.
-   Users.
-   Agents.
-   Tasks.
-   Activities.
-   Documents.
-   Resources.
-   Settings.

The Command Menu will also act as a quick-action center.

Each feature may register its own commands.

Initial search implementation will use PostgreSQL Full Text Search.

## 14. Onboarding and dashboard

### 14.1 Onboarding

After email verification:

1.  Welcome.
2.  Profile and avatar.
3.  Workspace customization.
4.  Introduction to MCP agent connections.
5.  Dashboard.

Progress will be saved. Non-mandatory steps may be skipped.

### 14.2 Dashboard

The dashboard will be modular and customizable.

Users will be able to:

-   Add and remove widgets.
-   Show and hide widgets.
-   Reorder positions.
-   Resize widgets when supported.
-   Restore the default layout.

The layout will be saved per user and Workspace.

## 15. Responsiveness and interface

Full support for:

-   Desktop.
-   Tablet.
-   Mobile.

The interface will use Next.js App Router, TypeScript Strict, Tailwind
CSS, and shadcn/ui.

Guidelines:

-   Minimalist design.
-   Light, Dark, and System themes.
-   Customizable design tokens.
-   Reusable components.
-   Accessibility.
-   Responsive navigation.
-   Adaptive presence and activity panels.

## 16. Billing and monetization

The initial payment provider will be Mercado Pago.

-   Subscription associated with a Workspace.
-   Entitlements stored internally.
-   Validated and idempotent webhooks.
-   Asynchronous processing through BullMQ.
-   Provider abstraction to support a future Stripe integration.

Commercial plan prices and limits will be defined later.

## 17. Planned technology stack

### Frontend

-   Next.js App Router.
-   TypeScript Strict.
-   Tailwind CSS.
-   shadcn/ui.
-   Lucide React.
-   SWR.
-   Zustand.
-   nuqs.
-   React Hook Form.
-   Zod.
-   next-intl.
-   next-themes.
-   TanStack Table.
-   Recharts.
-   Tiptap.
-   Yjs.

### Backend

-   Next.js Server Actions.
-   Next.js Route Handlers.
-   Better Auth.
-   Official MCP SDK for TypeScript.
-   Prisma 7.
-   PostgreSQL.
-   Redis.
-   BullMQ.
-   RustFS.
-   Resend.
-   React Email.
-   Cloudflare Turnstile.

### Testing and quality

-   Vitest.
-   React Testing Library.
-   Playwright.
-   MSW.
-   Biome.
-   TypeScript.
-   Husky.
-   lint-staged.
-   Commitlint.
-   GitHub Actions.

### Infrastructure

-   Docker Compose.
-   Caddy.
-   GitHub Container Registry.
-   GitHub Actions.
-   Renovate.

## 18. Security

Mandatory requirements:

-   Multi-tenant isolation.
-   Server-side authorization.
-   Zod validation.
-   Rate limiting.
-   Session protection.
-   Secure tokens.
-   Secrets stored in environment variables.
-   CSP and security headers.
-   Audit logging.
-   Abuse protection.
-   Permission validation on every MCP call.

Hiding a tool from MCP discovery must never be considered a sufficient
security mechanism.

## 19. Development planning and governance

The project will use GitHub Copilot as its primary AI-assisted
development environment.

### 19.1 Mandatory planning

New features, integrations, and significant architectural changes must
be planned before implementation.

The project planner agent will be responsible for:

-   Analyzing requirements.
-   Consulting existing documentation.
-   Identifying dependencies.
-   Creating tasks.
-   Defining acceptance criteria.
-   Presenting the plan for human approval.

### 19.2 Task files

Individual task records will be stored in `.github/tasks/`.

Each task must include:

-   Sequential ID.
-   Title.
-   Status.
-   Branch.
-   Objective.
-   Context.
-   Scope.
-   Out of scope.
-   Planned commits.
-   Acceptance criteria.
-   Validations.
-   Notes.

Statuses:

-   `PENDING`
-   `IN_PROGRESS`
-   `REVIEW`
-   `APPROVED`
-   `BLOCKED`

`AGENT-git` sets `APPROVED` only when starting the next authorized task, after verifying the previous PR received the user's approval and was merged into `main`.

### 19.3 Git governance

The specialized `AGENT-git` agent will be exclusively responsible for
executing Git and GitHub CLI commands within the agents' workflow.

Rules:

-   Never modify `main` directly.
-   Create a dedicated branch for each unit of work.
-   Synchronize with `origin/main` before starting each task.
-   Create small, logical commits.
-   Follow Conventional Commits.
-   Record commit hashes in the task file.
-   Push the branch.
-   Open a Pull Request.
-   Wait for human review and approval.
-   Never approve or merge into `main`.

The user will review and merge Pull Requests.

The next task may only begin after the previous Pull Request has been
merged into `main`.

The agent's exclusivity will be reinforced through Copilot instructions
and GitHub branch protection, recognizing that AI instructions alone do
not provide technical permission isolation.

## 20. Overall success criteria

The starter will be considered functional when:

1.  Users can create and manage accounts.
2.  Personal Workspaces are created automatically.
3.  Organizations and members can be managed.
4.  Multi-tenant authorization is enforced.
5.  External clients can connect to MCP through OAuth.
6.  Agents can operate authorized resources.
7.  Users can monitor activities in real time.
8.  The system records tasks, activities, and audit events.
9.  Sharing respects permissions.
10. Billing and entitlements work.
11. Automated tests and CI are operational.
12. The application can be deployed to a VPS using Docker Compose.

------------------------------------------------------------------------

**End of PRD --- version 0.1.0**
