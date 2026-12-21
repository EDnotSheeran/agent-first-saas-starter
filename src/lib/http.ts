/** Shared JSON fetcher for client-side data fetching (ADR-015: SWR). */
export async function jsonFetcher<T>(url: string): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return (await response.json()) as T;
}
