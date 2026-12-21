# DATABASE.md

**Project:** Agent-First SaaS Starter\
**Version:** 0.1.0\
**Status:** Approved

## 1. Purpose

This document defines the data architecture of the Agent-First SaaS
Starter, using PostgreSQL as the primary database and Prisma 7 as the
ORM.

The objectives are to:

-   Define entities and relationships.
-   Ensure isolation between Workspaces.
-   Support users, organizations, and multiple Workspaces.
-   Support MCP connections and agent sessions.
-   Persist agent tasks and activities.
-   Support documents, files, and sharing.
-   Record notifications and audits.
-   Support billing and entitlement management.
-   Ensure referential integrity and data consistency.

The model must evolve as features are implemented. It is not necessary
to create all tables in the first development task.

------------------------------------------------------------------------

# 2. Data modeling principles

1.  PostgreSQL will be the primary persistent database.
2.  Prisma 7 will be used as the ORM.
3.  All entities belonging to a Workspace must have an explicit
    association with it.
4.  User-owned data must have an explicit association with the user.
5.  Temporary data must not be persisted in PostgreSQL without a clear
    need.
6.  Files and large payloads must be stored in RustFS.
7.  PostgreSQL will store metadata, relationships, and information
    required for authorization.
8.  Relationships must have referential integrity.
9.  Important operations must use transactions.
10. Do not use polymorphic `ownerId` fields to represent different owner
    types.
11. Avoid duplicating information that can be derived from
    relationships.
12. Audit data must be append-only.
13. Deletions must account for history, auditing, and legal retention.
14. All operations must enforce multi-tenant isolation.

## 2.1 Conventions

-   IDs: UUID.
-   Dates: stored in UTC.
-   Date fields: `createdAt`, `updatedAt`, and `deletedAt` when
    applicable.
-   Tables and fields: names consistent with the convention adopted by
    Prisma.
-   Relationships: explicit foreign keys.
-   Indexes: created for frequent queries and uniqueness constraints.
-   Monetary values: use integers in the currency's minor units or
    `Decimal`, never `Float`.
-   States: use enums when the set of values is closed and controlled.

The definitive ID generation and naming strategy must be applied
consistently throughout the schema.

------------------------------------------------------------------------

# 3. Entity overview

The database will be conceptually organized into the following domains:

  Domain           Main entities
  ---------------- ---------------------------------------------------
  Authentication   User, Account, Session, Verification
  Organizations    Organization, Member, Invitation
  Workspaces       Workspace, WorkspaceMember
  Agents           AgentConnection, AgentSession
  Activities       AgentTask, AgentActivity
  MCP              OAuthClient, OAuthAccessToken, OAuthAuthorization
  Files            File, FileVersion
  Documents        Document
  Sharing          ResourceShare, ShareLink
  Notifications    Notification, NotificationPreference
  Auditing         AuditLog
  Billing          Plan, Subscription, Payment, WebhookEvent
  Entitlements     Entitlement, WorkspaceEntitlement
  Feature Flags    FeatureFlag, FeatureFlagOverride
  Events           OutboxEvent

Authentication entities managed by Better Auth must follow the schema
and requirements of the plugins in use. Do not duplicate tables already
managed by Better Auth without a demonstrated need.

------------------------------------------------------------------------

# 4. Users and authentication

## 4.1 User

Represents a human identity on the platform.

Conceptual fields:

  Field           Type       Description
  --------------- ---------- -----------------------------------
  id              UUID       Identifier
  name            String     Display name
  username        String     Globally unique public identifier
  email           String     Primary email
  emailVerified   Boolean    Whether the email is verified
  image           String?    Avatar
  locale          String     Language
  region          String     Region
  timezone        String     Time zone
  createdAt       DateTime   Creation date
  updatedAt       DateTime   Last update

Rules:

-   The primary email will be immutable.
-   The username must be globally unique.
-   The username will initially be generated from the user's name.
-   In case of a collision, append a numeric suffix.
-   Users may edit their display name, username, and avatar.
-   The avatar may be a default image or a file uploaded by the user.
-   AI-generated avatars may be added in the future.

The final model must follow Better Auth's User structure, adding custom
fields when necessary.

## 4.2 Account

Represents providers and credentials linked to a user.

The Better Auth structure will be used for:

-   Email and password.
-   GitHub OAuth.
-   Other future providers.

Rules:

-   One identity may have multiple linked accounts.
-   Linking GitHub must follow the verified-email policy defined in the
    PRD.
-   Credentials must not be stored in plaintext.

## 4.3 Session

Represents authenticated sessions.

It must support:

-   Session identification.
-   Related user.
-   Creation date.
-   Expiration date.
-   Device and origin information, when available.
-   Revocation.

Policy:

-   Inactivity expiration: 7 days.
-   Maximum session lifetime: 30 days.
-   Logout must revoke the session.
-   Users may view and revoke sessions.

## 4.4 Verification

Represents verification tokens and codes managed by Better Auth.

It must support the email OTP flows defined in the PRD.

## 4.5 TwoFactor

TOTP authentication and recovery codes must follow the structure of the
Better Auth two-factor plugin.

Secrets and recovery codes must be protected according to Better Auth
recommendations.

------------------------------------------------------------------------

# 5. Organizations and Workspaces

## 5.1 Organization

Represents an organization that groups users and Workspaces.

The organization and membership structure will be based on the Better
Auth Organization plugin.

## 5.2 Member

Represents a user's membership in an organization.

Initial roles:

-   OWNER
-   ADMIN
-   MEMBER
-   VIEWER

Specific permissions will be detailed in the authorization layer.

## 5.3 Invitation

Represents an invitation to join an organization.

Rules:

-   Invitations are sent by email.
-   Validity period: 7 days.
-   OWNER and ADMIN may invite users.
-   Invitations must have a status and expiration date.
-   Accepted invitations must no longer remain active.

## 5.4 Workspace

Represents a workspace and the primary isolation boundary for resources.

Conceptual fields:

  Field            Type       Description
  ---------------- ---------- ---------------------------
  id               UUID       Identifier
  organizationId   UUID?      Related organization
  name             String     Name
  slug             String     Human-friendly identifier
  createdAt        DateTime   Creation date
  updatedAt        DateTime   Last update

Rules:

-   Every user will have a personal Workspace.
-   Organizations may have multiple Workspaces.
-   Business resources will belong to a Workspace.
-   The personal Workspace will be created after email verification.
-   The initial name will be `%USERNAME%'s Workspace`.
-   The association between Organization and Workspace must be explicit.

Do not use a polymorphic column to represent Workspace ownership.

## 5.5 WorkspaceMember

Represents a user's membership in a Workspace.

Conceptual fields:

-   `id`
-   `workspaceId`
-   `userId`
-   `role`
-   `createdAt`

The association must enforce uniqueness for each Workspace and user
pair.

The relationship between `Organization Member` and `WorkspaceMember`
must be explicitly defined, avoiding duplicated roles without a clear
need.

## 5.6 Workspace Settings

Workspace-specific settings must be stored separately or in a controlled
structure.

Examples:

-   Interface preferences.
-   Collaboration settings.
-   Resource settings.
-   Workspace notification preferences.

Do not mix user settings with Workspace settings.

------------------------------------------------------------------------

# 6. Agent connections and sessions

It is important to distinguish three concepts:

-   Connection: the persistent identity and authorization of an agent
    client.
-   Session: an active execution or connection session for an agent.
-   Activity: an observable event produced by the agent.

## 6.1 AgentConnection

Represents an authorized connection from an MCP client to a Workspace.

Conceptual fields:

  Field           Type        Description
  --------------- ----------- ----------------------
  id              UUID        Identifier
  workspaceId     UUID        Workspace
  userId          UUID        Responsible user
  name            String      Custom name
  avatar          String?     Avatar
  color           String?     Identification color
  clientName      String?     Client name
  clientVersion   String?     Reported version
  status          Enum        Connection state
  createdAt       DateTime    Creation date
  revokedAt       DateTime?   Revocation date

Rules:

-   A connection belongs to a Workspace.
-   A connection has a responsible user.
-   A connection may have multiple sessions.
-   Specific permissions must be stored in a dedicated structure.
-   Revoking a connection must prevent new operations.
-   Operations already accepted must follow an explicit completion or
    cancellation policy.

The client must not declare an arbitrary identity to obtain privileges.

## 6.2 AgentConnectionPermission

Represents permissions granted to a connection.

It must support domain-level and, when necessary, resource-level
permissions.

Effective authorization will be limited by the intersection of:

-   User permissions.
-   Connection permissions.
-   Resource permissions.
-   OAuth scopes.

The exact structure must avoid duplicated or ambiguous permissions.

## 6.3 AgentSession

Represents an agent execution session.

Conceptual fields:

-   `id`
-   `agentConnectionId`
-   `workspaceId`
-   `userId`
-   `clientSessionId`
-   `status`
-   `startedAt`
-   `lastActivityAt`
-   `endedAt`

Rules:

-   A connection may have multiple sessions.
-   Each session must have an independent history.
-   Sessions must not be confused with persistent connections.
-   Ending a session does not imply revoking the connection.

------------------------------------------------------------------------

# 7. Agent tasks and activities

## 7.1 AgentTask

Represents a task executed or monitored by an agent.

Conceptual fields:

-   `id`
-   `workspaceId`
-   `agentConnectionId`
-   `agentSessionId`
-   `title`
-   `description`
-   `status`
-   `progress`
-   `startedAt`
-   `completedAt`
-   `createdAt`
-   `updatedAt`

Initial states:

-   PENDING
-   IN_PROGRESS
-   COMPLETED
-   FAILED
-   CANCELLED
-   BLOCKED

Progress will be optional and must follow a scale defined by the
application.

## 7.2 AgentActivity

Represents an observable event produced by an agent.

Conceptual fields:

-   `id`
-   `workspaceId`
-   `agentConnectionId`
-   `agentSessionId`
-   `agentTaskId`
-   `type`
-   `title`
-   `description`
-   `resourceType`
-   `resourceId`
-   `metadata`
-   `payloadStorageKey`
-   `createdAt`

Examples:

-   Task started.
-   Tool executed.
-   Document created.
-   File uploaded.
-   Progress updated.
-   Error encountered.
-   Navigation requested.

Rules:

-   Activities must represent observable actions.
-   Do not store internal thoughts or model reasoning chains.
-   Small metadata may be stored in PostgreSQL.
-   Large payloads must be stored in RustFS.
-   History must remain available while the Workspace exists, subject to
    retention policies.

------------------------------------------------------------------------

# 8. OAuth and MCP

The MCP server will need to store authorization information of its own
or integrate with the selected OAuth provider.

The structure must account for:

-   OAuthClient.
-   OAuthAuthorization.
-   OAuthAccessToken.
-   OAuthRefreshToken, when applicable.
-   OAuthConsent, when necessary.

The definitive names and fields must follow the implementation of the
selected Authorization Server.

Requirements:

-   OAuth 2.1.
-   Authorization Code.
-   PKCE.
-   Expiring tokens.
-   Revocation.
-   Scopes.
-   Association with the user and MCP connection.
-   Audience and client validation.
-   Protection against improper token reuse.

Tokens and secrets must be stored with appropriate protection. Access
tokens must not be stored in plaintext when the architecture allows
hashed storage.

The OAuth model must not duplicate Better Auth web sessions.

------------------------------------------------------------------------

# 9. Files and documents

## 9.1 File

Represents the metadata of a file stored in RustFS.

Conceptual fields:

  Field          Type        Description
  -------------- ----------- --------------------
  id             UUID        Identifier
  workspaceId    UUID        Workspace
  uploadedById   UUID        Responsible user
  name           String      Original name
  mimeType       String      MIME type
  size           BigInt      Size in bytes
  storageKey     String      RustFS key
  checksum       String?     Integrity hash
  status         Enum        State
  createdAt      DateTime    Creation date
  deletedAt      DateTime?   Soft deletion date

Rules:

-   Binary content will not be stored in PostgreSQL.
-   `storageKey` must not be exposed as a public URL.
-   Downloads must go through authorization.
-   Incomplete uploads must be cleaned up.
-   Files may have versions.

## 9.2 FileVersion

Represents a version of a file.

It must store:

-   Related file.
-   Storage key.
-   Size.
-   MIME type.
-   Checksum.
-   Responsible user.
-   Creation date.

The versioning policy will be defined as part of the file feature.

## 9.3 Document

Represents a document belonging to a Workspace.

Conceptual fields:

-   `id`
-   `workspaceId`
-   `createdById`
-   `title`
-   `content`
-   `contentType`
-   `status`
-   `createdAt`
-   `updatedAt`
-   `deletedAt`

Documents may use Tiptap and Yjs for collaboration.

The persistence strategy for collaborative state must be defined during
implementation, without automatically mixing collaboration snapshots
with business content.

------------------------------------------------------------------------

# 10. Sharing

## 10.1 ResourceShare

Represents private sharing of a resource with specific users.

Conceptual fields:

-   `id`
-   `workspaceId`
-   `resourceType`
-   `resourceId`
-   `sharedWithUserId`
-   `permission`
-   `createdById`
-   `createdAt`
-   `expiresAt`

Initial permissions:

-   VIEW
-   EDIT

The structure must ensure that sharing does not grant access beyond the
owner's permissions or Workspace rules.

## 10.2 ShareLink

Represents a public sharing link.

Conceptual fields:

-   `id`
-   `workspaceId`
-   `resourceType`
-   `resourceId`
-   `tokenHash`
-   `permission`
-   `createdById`
-   `expiresAt`
-   `revokedAt`
-   `createdAt`

Rules:

-   Public links are disabled by default.
-   Tokens must be random and unpredictable.
-   Store the token hash, not the plaintext token.
-   Support expiration and revocation.
-   Default permission is VIEW.
-   EDIT is allowed only when explicitly enabled.

------------------------------------------------------------------------

# 11. Notifications

## 11.1 Notification

Represents a persistent notification for a user.

Conceptual fields:

-   `id`
-   `userId`
-   `workspaceId`
-   `type`
-   `title`
-   `body`
-   `resourceType`
-   `resourceId`
-   `readAt`
-   `createdAt`

Rules:

-   Notifications will be persisted in PostgreSQL.
-   Real-time updates will be delivered through SSE.
-   Critical security notifications cannot be disabled.

## 11.2 NotificationPreference

Represents notification preferences.

It must support preferences by user and, when necessary, by Workspace.

The structure must distinguish:

-   In-app notification preferences.
-   Email preferences.
-   Preferences for non-critical events.

Mandatory security notifications must ignore disable preferences.

------------------------------------------------------------------------

# 12. Auditing

## 12.1 AuditLog

Represents an immutable record of a relevant action.

Conceptual fields:

-   `id`
-   `workspaceId`
-   `actorUserId`
-   `actorAgentConnectionId`
-   `actorType`
-   `action`
-   `resourceType`
-   `resourceId`
-   `origin`
-   `result`
-   `metadata`
-   `createdAt`

Rules:

-   Append-only.
-   No updates or deletions by the application.
-   OWNER and ADMIN may query records according to authorization.
-   Distinguish human, agent, and system actions.
-   Avoid storing sensitive data.
-   Record relevant security and administrative events.

The retention strategy must comply with legal and operational
requirements.

------------------------------------------------------------------------

# 13. Billing and subscriptions

## 13.1 Plan

Represents a commercial plan.

Conceptual fields:

-   `id`
-   `name`
-   `slug`
-   `description`
-   `isActive`
-   `createdAt`
-   `updatedAt`

Plan limits and features must be controlled through entitlements, not
conditionals scattered throughout the application.

## 13.2 Subscription

Represents a subscription associated with a Workspace.

Conceptual fields:

-   `id`
-   `workspaceId`
-   `planId`
-   `provider`
-   `providerSubscriptionId`
-   `status`
-   `currentPeriodStart`
-   `currentPeriodEnd`
-   `cancelAtPeriodEnd`
-   `createdAt`
-   `updatedAt`

## 13.3 Payment

Represents a payment related to a subscription or charge.

It must store:

-   Workspace.
-   Related subscription, when applicable.
-   Provider.
-   External identifier.
-   Amount.
-   Currency.
-   Status.
-   Relevant dates.

Monetary values must use minor currency units or Decimal.

## 13.4 WebhookEvent

Represents a webhook received from an external provider.

It must store:

-   Provider.
-   External event identifier.
-   Type.
-   Validated payload or payload reference.
-   Processing status.
-   Received date.
-   Processed date.

It must have sufficient uniqueness constraints to prevent duplicate
processing.

------------------------------------------------------------------------

# 14. Entitlements and Feature Flags

These concepts must remain separate.

## 14.1 Entitlement

Represents a feature or limit made available by a plan.

Examples:

-   Maximum number of members.
-   Maximum number of MCP connections.
-   Storage limit.
-   Advanced features.
-   Collaboration features.

## 14.2 WorkspaceEntitlement

Represents the effective entitlements of a Workspace.

Resolution must consider the plan, administrative overrides, and
business rules.

A downgrade must not delete existing members or data.

## 14.3 FeatureFlag

Represents a feature enabled or disabled in the application.

## 14.4 FeatureFlagOverride

Represents a behavior override for a specific user or Workspace.

Feature Flags control feature activation.

Entitlements control what the plan allows.

RBAC controls who may perform an action.

These three responsibilities must not be mixed.

------------------------------------------------------------------------

# 15. Events and Outbox

## 15.1 OutboxEvent

Represents an event persisted in the same transaction as the business
operation.

Conceptual fields:

-   `id`
-   `workspaceId`
-   `eventType`
-   `aggregateType`
-   `aggregateId`
-   `payload`
-   `status`
-   `attempts`
-   `createdAt`
-   `processedAt`

Rules:

-   Insert together with the business transaction.
-   Process asynchronously.
-   Ensure idempotency.
-   Use controlled retries.
-   Allow identification of events that have repeatedly failed.

Do not use Outbox for presence, cursors, or other ephemeral events.

------------------------------------------------------------------------

# 16. Main relationships

Conceptual overview:

``` text
User
 ├── Accounts
 ├── Sessions
 ├── Organizations (through Member)
 ├── Workspaces (through WorkspaceMember)
 ├── AgentConnections
 └── Notifications

Organization
 ├── Members
 ├── Invitations
 └── Workspaces

Workspace
 ├── WorkspaceMembers
 ├── AgentConnections
 │    └── AgentSessions
 ├── AgentTasks
 ├── AgentActivities
 ├── Files
 ├── Documents
 ├── ResourceShares
 ├── ShareLinks
 ├── Notifications
 ├── AuditLogs
 ├── Subscription
 ├── Entitlements
 └── OutboxEvents
```

Definitive relationships must be expressed through foreign keys and
constraints in PostgreSQL.

------------------------------------------------------------------------

# 17. Indexes and uniqueness

Indexes must be defined based on query patterns and integrity rules.

Expected indexes include:

### Users

-   Unique username.
-   Unique email according to Better Auth configuration.

### Organizations and Workspaces

-   Slug unique within the appropriate scope.
-   Unique association between user and Workspace.
-   Unique association between user and organization.

### Agents

-   Indexes by Workspace.
-   Indexes by connection and session.
-   Indexes by status and activity date.

### Activities

-   Index by Workspace and date.
-   Index by session.
-   Index by task.
-   Index by activity type when necessary.

### Files and documents

-   Index by Workspace.
-   Index by creator.
-   Index by update date.
-   Search indexes.

### Notifications

-   Index by user and date.
-   Index for unread notifications.

### Auditing

-   Index by Workspace and date.
-   Index by actor.
-   Index by resource.

### Billing

-   Unique external identifiers per provider when applicable.
-   Index by Workspace and status.
-   Unique webhook events per provider.

Do not create indexes indiscriminately. Indexes must be justified by
queries or constraints.

------------------------------------------------------------------------

# 18. Deletion, retention, and integrity

Deletion must account for the type of data.

### Soft deletion

May be used for:

-   Files.
-   Documents.
-   Resources that need recovery.
-   Records whose physical deletion would harm auditing or history.

### Hard deletion

May be used when:

-   There is no retention requirement.
-   There are no dependencies.
-   Applicable law allows it.
-   The operation complies with the account deletion policy.

### User deletion

Account deletion must:

-   Revoke sessions.
-   Revoke MCP connections.
-   Remove or anonymize personal data according to the approved policy.
-   Respect legal retention obligations.
-   Preserve audit records when necessary, without retaining personal
    data longer than permitted.

### Integrity

-   Use foreign keys.
-   Define deletion policies explicitly.
-   Avoid cascades that could delete critical history.
-   Use transactions for compound operations.
-   Ensure consistency between PostgreSQL and RustFS through
    compensation and cleanup processes.

------------------------------------------------------------------------

# 19. Temporary data and Redis

Not all data needs to be persisted in PostgreSQL.

Redis will be used for:

-   Presence.
-   Heartbeats.
-   Temporary real-time session data.
-   Cache.
-   Rate limiting.
-   BullMQ queues.
-   Distributed locks when necessary.

Data representing business history, auditing, tasks, and activities must
remain persisted in PostgreSQL according to their policies.

------------------------------------------------------------------------

# 20. Migration strategy

All schema changes must be versioned through Prisma migrations.

Rules:

1.  Do not edit migrations that have already been applied.
2.  Do not manually modify the production database to bypass migrations.
3.  Review migrations before applying them in production.
4.  Use small migrations related to the task.
5.  Avoid destructive migrations without a migration plan.
6.  Use seeds only for data required by development or initial
    configuration.
7.  Do not put personal data or secrets in seeds.
8.  Validate compatibility between the Prisma schema and PostgreSQL.

Implementation must validate the specific Prisma 7 configuration and
migration workflow.

------------------------------------------------------------------------

# 21. Database security

-   PostgreSQL must not be publicly exposed.
-   Credentials must be stored in secrets or environment variables.
-   Use a database user with the minimum required privileges.
-   Do not use administrative credentials in the application.
-   Validate tenant context before queries and mutations.
-   Avoid raw SQL without a clear need.
-   When using raw SQL, parameterize inputs.
-   Do not log credentials or sensitive data.
-   Backups must be protected and tested.

------------------------------------------------------------------------

# 22. Model evolution

The schema must be implemented progressively according to the roadmap.

Implementation order must respect dependencies between domains.

New entities or significant changes must:

1.  Be planned.
2.  Have their relationships and constraints documented.
3.  Evaluate multi-tenant impact.
4.  Evaluate indexes and expected volume.
5.  Evaluate migration and compatibility.
6.  Update this document when necessary.
7.  Update `DECISIONS.md` if an approved decision changes.

**Final rule:** Every persistent entity must have a clear purpose,
explicit relationships, and a defined authorization, retention, and
deletion policy. Workspace isolation must be enforced in every
operation, not only in the interface.
