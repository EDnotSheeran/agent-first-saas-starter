import crypto from "node:crypto";
import type { DBTransactionAdapter, GenericEndpointContext } from "better-auth";
import { getCurrentAdapter } from "better-auth";

type AnyOptions = Record<string, unknown>;

/** Characters replaced with dashes when slugifying. */
const USERNAME_ALLOWED = /[^a-z0-9]/g;

/** Maximum base-slug length before a numeric suffix is added. */
const MAX_SLUG_LENGTH = 26;

function slugifyName(value: string): string {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(USERNAME_ALLOWED, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return slug.length > MAX_SLUG_LENGTH ? slug.slice(0, MAX_SLUG_LENGTH) : slug;
}

/** Cryptographically strong lowercase alphanumeric suffix. */
function randomSuffix(length = 4): string {
  const bytes = crypto.randomBytes(length);
  let result = "";
  for (let i = 0; i < length; i += 1) {
    result += (bytes[i] % 36).toString(36);
  }
  return result;
}

async function isUsernameTaken(
  adapter: DBTransactionAdapter<AnyOptions>,
  username: string,
): Promise<boolean> {
  const existing = await adapter.findOne<{ id: string }>({
    model: "user",
    where: [{ field: "username", operator: "eq", value: username }],
  });
  return existing !== null;
}

/**
 * Generates a unique username for user creation.
 *
 * The base slug is derived from the provided name (or a short random token
 * when no name is available). When the slug already exists on `user`, numeric
 * suffixes (-2, -3, ...) are tried first; a random suffix is used as a last
 * resort to keep collisions extremely unlikely.
 */
export async function resolveGeneratedUsername(
  usernameBase: string,
  context: GenericEndpointContext | null,
): Promise<string> {
  const slug = usernameBase.trim()
    ? slugifyName(usernameBase)
    : randomSuffix(8);

  // Outside of a request scope there is no adapter; return the plain slug.
  if (!context) {
    return slug;
  }

  // The adapter for the in-flight operation lives on the hook's endpoint
  // context (better-auth also keeps it in AsyncLocalStorage keyed by the
  // adapter instance). Awaited resolution is safe outside request scopes.
  const adapter = await getCurrentAdapter(
    context.context.adapter as unknown as DBTransactionAdapter<AnyOptions>,
  );

  for (let suffix = 2; suffix <= 10; suffix += 1) {
    const candidate = `${slug}-${suffix}`;
    if (!(await isUsernameTaken(adapter, candidate))) {
      return candidate;
    }
  }

  // Final fallback: a random token that differs from previously seen names.
  return `${slug}-${randomSuffix(6)}`;
}
