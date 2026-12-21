---
name: database-conventions
description: Apply the approved PostgreSQL and Prisma 7 data model, migration, transaction, indexing, tenant ownership, and persistence conventions.
---

# Database Conventions

## Source of truth
Follow `.github/planning/DATABASE.md`, `.github/planning/DECISIONS.md`, and `.github/planning/PRD.md`. The approved schema design takes precedence over generic ORM advice.

## Baseline conventions
- PostgreSQL with Prisma 7; do not introduce SQLite.
- Use UUID identifiers unless an approved schema decision specifies otherwise.
- Store timestamps in UTC and use the project's standard created/updated/deleted timestamp conventions.
- Represent money using integer minor units or an explicitly selected Decimal representation; never use floating point for currency.
- Model tenant ownership explicitly with Workspace relations and foreign keys.
- Avoid polymorphic ownership fields where explicit relations are possible.
- Use database constraints and indexes to protect invariants, not only application checks.

## Prisma usage
- Follow the installed Prisma 7 configuration and generated-client conventions.
- Keep database access behind the approved persistence/repository boundary.
- Do not put Prisma queries in React components or scatter them through route handlers.
- Use transactions for multi-record invariants and membership/permission changes.
- Keep transaction scopes short and avoid external network calls inside database transactions.
- Use idempotency constraints for webhook/event processing where required.

## Migrations
- Create migrations through the project's approved Prisma workflow.
- Never edit an already-applied migration to change production history.
- Review generated SQL for destructive operations, locking implications, data backfills, and rollback limitations.
- Do not run migrations against production or shared environments without explicit authorization.
- Do not reset, drop, or seed destructive data without explicit user approval.

## Data lifecycle and storage
- Follow the approved separation: PostgreSQL stores metadata and relationships; RustFS stores large file bytes/payloads.
- Use Transactional Outbox records for durable side effects.
- Keep ephemeral Redis state out of durable relational history unless explicitly required.
- Respect account deletion, retention, audit immutability, and Workspace lifecycle requirements.

## Review checklist
Check foreign keys, unique constraints, nullable semantics, tenant scoping, cascade behavior, indexes, query patterns, migration safety, transaction boundaries, and test coverage before proposing schema changes.
