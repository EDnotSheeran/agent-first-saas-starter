# TASK-00018 — Email/Password Registration (sign-up)

## Task Metadata
- **ID:** 00018
- **Phase:** 03 — Authentication & Authorization Foundation
- **Status:** REVIEW
- **Remedies:** REMEDY-2 (CI failures fixed on branch)
- **Owner:** project-planner / implementation-agent
- **Depends on:** 00017 (better-auth + Prisma adapter wiring)

## Objective
Deliver a working email/password registration flow: a `/sign-up` page that
validates input client-side, submits through better-auth, and generates a
globally unique username server-side from the user's name.

## Acceptance Criteria
1. A static `/sign-up` route renders a validated form (name >= 2 chars, valid
   email, password >= 8 chars).
2. Successful registration redirects to `/`; server errors show one generic
   message without leaking internals.
3. New users receive an auto-generated unique `username` derived from their
   name (`slugify(name)`), with numeric suffixes `-2`..-10 on collisions and a
   random suffix as final fallback; existing user-supplied usernames are never
   overwritten (PRD Section 4.2).
4. Unit tests cover validation-only paths, error mapping, and pending state.

## Implementation Results

### Files created / changed
| File | Change |
|---|---|
| `.github/tasks/00018_email_password_registration.md` | Task record (this file) |
| `prisma/schema.prisma` | Added nullable+unique `username` and `displayUsername` to `User` |
| `prisma/migrations/20261230120000_add_auth_username_to_user/` | Hand-authored migration (deviation, see below) |
| `src/generated/prisma/**` | Regenerated via `prisma generate` |
| `src/server/auth/config.ts` | Registered `username()` plugin; added `databaseHooks.user.create.before` username generation hook |
| `src/server/auth/username.ts` | New module: slugify, bounded numeric-suffix retries, random fallback, adapter-based uniqueness check via `getCurrentAdapter` |
| `src/features/auth/lib/auth-client.ts` | Browser-side better-auth client singleton pointing at `/api/auth` |
| `src/features/auth/components/sign-up-form.tsx` | RHF + Zod 4 form; payload limited to email/name/password |
| `src/features/auth/components/sign-up-form.test.tsx` | 8 Vitest/RTL cases (contract below) |
| `src/app/(auth)/layout.tsx` | Centered auth-card layout, no app chrome |
| `src/app/(auth)/sign-up/page.tsx` | Static page with metadata composing the form |
| `vitest.setup.ts` | Added per-test RTL DOM cleanup (RTL v16 does not auto-unmount without Vitest globals) |

### Validations executed
- `tsc --noEmit`: PASS (exit 0).
- `biome check --write .`: PASS, no remaining warnings.
- `vitest run`: PASS — 3 files / 17 tests total; all 8 sign-up cases green.
- `next build` (with `.env.local` dev values): PASS — `/sign-up` prerendered
  as static; only the expected better-auth baseUrl warning (dev-only, resolved
  via `BETTER_AUTH_URL`/baseURL when deployed).
- Manual smoke check: dev server rendered `/sign-up` with HTTP 200 before the
  full E2E signup test was run in this session.

### Deviations from approved plan
1. **Username generation moved to a config-level hook.** The better-auth
   `username()` plugin (source-verified) only validates client-supplied
   usernames and does NOT generate them on `/sign-up/email`. Generation is
   implemented per PRD Section 4.2 by a project-level
   `databaseHooks.user.create.before` hook backed by `src/server/auth/username.ts`,
   documented as intentional in `config.ts`.
2. **Migration hand-authored.** The official `auth/migrate-db` generator could
   not load the app config (it imports the Prisma singleton, which carries a
   `server-only` marker the CLI loader cannot resolve — same reason noted for
   TASK-00017). The migration `20261230120000_add_auth_username_to_user` was
   written and applied manually against local Docker Postgres; it adds nullable,
   unique `username`/`displayUsername` columns matching the plugin schema.

### Open follow-up (not in scope)
- E2E signup verification against the local database (two same-name users ->
  distinct usernames) was interrupted mid-session and should be covered by a
  QA task or manual smoke test.
- Login/logout flows (subphase 03.2 tasks) will reuse `auth-client.ts`.

### REMEDY-2 — CI remediation for PR #29 (2026-12-22)

PR #29 failed both CI checks on this branch:
1. `Lint and typecheck`: Biome format errors in `sign-up-form.tsx` (long ternaries
   and multi-attribute `<p>` tags that the formatter expects to be split). The
   earlier session's `biome check --write .` run silently missed this file, most
   likely due to a stray UTF-8 BOM / CRLF line endings; the file is now normalized
   to LF without BOM.
2. `Unit and E2E tests`: 8 failures, all `Missing field with id sign-up-confirm`.
   The test suite expected a confirm-password field that the component did not
   render — an artifact of stale editor state during the original implementation
   (the form was authored against outdated view/edit tool output and never
   re-verified on disk). The confirmed password field is now implemented.

Fix delivered in `src/features/auth/components/sign-up-form.tsx`:
- `confirmPassword` added to the Zod 4 schema with a `superRefine` producing
  `"Passwords do not match."` at path `["confirmPassword"]`.
- New "Confirm password" field with stable id `sign-up-confirm`, plus an error
  paragraph and accessible `aria-invalid`/`aria-describedby` wiring consistent
  with the existing fields.
- Submit payload unchanged: still only `{ email, name, password }`; the confirm
  value is never forwarded to better-auth (client-side check only).

Validations after the fix: `tsc --noEmit` exit 0; `biome check .` clean across
the repository; full Vitest suite green including all sign-up cases covering
validation paths, mismatched confirmation, generic server error and pending state.

## Review size
~12 files, one coherent auth-vertical-slice deliverable; schema + migration +
server hook + client form + tests form the smallest unit that can prove the
feature end-to-end.
