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
 * Session expiration policy in DATABASE.md Section 4.3 (inactivity 7 days, maximum
 * lifetime 30 days) must be applied when the login flow lands in subphase 03.2;
 * library defaults are intentionally not configured yet.
 */
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { username } from "better-auth/plugins";

import { prisma } from "@/server/database/client";
import { resolveGeneratedUsername } from "./username";

const githubClientId = process.env.GITHUB_CLIENT_ID;
const githubClientSecret = process.env.GITHUB_CLIENT_SECRET;

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),

  // TASK-00018 (Phase 03 / subphase 03.2): the plugin validates and normalizes
  // client-supplied usernames server-side and exposes /is-username-available.
  // It does not generate usernames; generation is implemented by the hook below
  // (PRD Section 4.2).
  plugins: [username()],

  emailAndPassword: { enabled: true },

  // GitHub OAuth (ADR-005) is only registered when both credentials are set.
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

  // TASK-00018 (PRD Section 4.2): derive a globally unique username from the
  // user's name at account creation, with numeric suffixes on collisions. The
  // plugin's hook only validates client-supplied usernames; this configuration
  // -level hook fills the field when none was provided (email sign-up and OAuth).
  databaseHooks: {
    user: {
      create: {
        async before(user, context) {
          const hasUsername =
            typeof (user as { username?: unknown }).username === "string";
          // Never overwrite a username explicitly provided by the caller.
          if (hasUsername && (user as { username?: string }).username) return;

          const name = typeof user.name === "string" ? user.name : "";
          const uniqueUsername = await resolveGeneratedUsername(
            name,
            context ?? null,
          );

          return { data: { ...user, username: uniqueUsername } };
        },
      },
    },
  },
});
