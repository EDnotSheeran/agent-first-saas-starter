"use client";

import { cn } from "cn";
import type * as React from "react";

/**
 * Styled label for form controls. Pair it with the control's `id` through the
 * `htmlFor` prop (or an explicit `id` for non-form controls) so assistive
 * technologies can associate the label with its control. See `.github/tasks/00007_state_forms_foundation.md`.
 */
function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: Generic label component; consumers must pair it with `htmlFor` or `id` on their control.
    <label
      data-slot="label"
      className={cn(
        "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
        className,
      )}
      {...props}
    />
  );
}

export { Label };
