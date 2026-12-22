import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";

import { prisma } from "@/server/database/client";

const githubClientId = process.env.GITHUB_CLIENT_ID;
const githubClientSecret = process.env.GITHUB_CLIENT_SECRET;

/**
 * Better Auth server instance (TASK-00017 — Phase 03 / subphase 03.1).
 *
 * The native models in `prisma/schema.prisma` were generated from this config
 * shape using the official Better Auth CLI, against a minimal temporary config
 * (see TASK-00017) because the generator could not load this file directly: it
 * imports the Prisma client singleton, which transitively pulls in a `server-only`
 * marker that the CLI's loader cannot resolve. The generated output was reviewed
 * and committed by hand.
 *
 * Session expiration policy in DATABASE.md §4.3 (inactivity 7 days, maximum
 * lifetime 30 days) must be applied when the login flow lands in subphase 03.2;
 * library defaults are intentionally not configured yet.
 */
export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  emailAndPassword: {
    enabled: true,
  },

  // GitHub OAuth (ADR-005) is only registered when both credentials are set.
  // See .env.example for the variable names.
  socialProviders:
    githubClientId && githubClientSecret
      ? {
          github: {
            clientId: githubClientId,
            clientSecret: githubClientSecret,
          },
        }
      : undefined,

  trustedOrigins: [process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"],
});
