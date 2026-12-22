import { createAuthClient } from "better-auth/react";

/**
 * Browser-side Better Auth client instance (TASK-00018).
 *
 * Points at the `/api/auth` catch-all Route Handler mounted in
 * `src/app/api/auth/[...all]/route.ts`. This module is import-safe in both
 * server and client contexts because it performs no I/O and imports no
 * server-only code; it is shared across auth features (sign-up now,
 * login/logout later) per the feature-local conventions.
 */
export const authClient = createAuthClient();
