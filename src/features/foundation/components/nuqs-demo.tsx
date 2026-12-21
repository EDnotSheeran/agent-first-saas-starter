"use client";

import { parseAsStringEnum, useQueryState } from "nuqs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** Demo slice proving URL state synchronization via nuqs (ADR-015). */
/** Page options for the URL state demo; shared by parser and toggle values. */
const PAGE_VALUES: Array<"overview" | "settings"> = ["overview", "settings"];
type Page = (typeof PAGE_VALUES)[number];

export function NuqsDemo() {
  // The enum parser constrains `page` to a literal union with an "overview"
  // default, so the hook returns a narrowed string and invalid values are
  // corrected on write.
  const [page, setPage] = useQueryState(
    "page",
    parseAsStringEnum(PAGE_VALUES).withDefault("overview"),
  );

  return (
    <div className="flex flex-col gap-2">
      <p className="text-muted-foreground text-xs">
        Current query param: <code>?page={page}</code>
      </p>

      <ToggleGroup
        // Single-select: exactly one option is pressed at a time. `page` is
        // always non-null because the parser has an "overview" default.
        value={[page]}
        onValueChange={(groupValue) => {
          const next = groupValue[0];
          if (next && PAGE_VALUES.includes(next as Page)) {
            setPage(next as Page);
          }
        }}
        variant="outline"
        size="sm"
        spacing={0}
      >
        <ToggleGroupItem value="overview">Overview</ToggleGroupItem>
        <ToggleGroupItem value="settings">Settings</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}
