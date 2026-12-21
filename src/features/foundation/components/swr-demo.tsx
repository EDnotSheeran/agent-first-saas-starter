"use client";

import useSWR from "swr";

import { jsonFetcher } from "@/lib/http";

type ServerTime = {
  iso: string;
};

/** Demo slice proving SWR data fetching through the shared fetcher (ADR-015). */
export function SwrDemo() {
  const { data, error, isLoading } = useSWR<ServerTime>(
    "/api/server-time",
    jsonFetcher,
  );

  if (isLoading) {
    return (
      <p className="text-muted-foreground text-sm">Loading server time…</p>
    );
  }

  // With `data` undefined and no error the hook is still loading; a failed
  // request always populates `error`, which is the only state to treat as a
  // fetch failure.
  if (error && !data) {
    return (
      <p className="text-destructive text-sm">
        Could not reach the demo API route. Try again later.
      </p>
    );
  }

  return (
    <p className="text-muted-foreground text-sm">
      Server time (ISO): <code>{data?.iso}</code>
    </p>
  );
}
