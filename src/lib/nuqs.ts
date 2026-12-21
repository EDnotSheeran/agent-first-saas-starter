import { createSerializer, parseAsStringEnum } from "nuqs";

/** Parsers for ADR-015 URL state keys; consumed by route handlers (server) and client hooks. */
export const searchParsers = {
  page: parseAsStringEnum(["overview", "settings"]).withDefault("overview"),
};

/** Server-side serializer bound to the parser map above (ADR-015). */
export const searchSerializer = createSerializer(searchParsers);
