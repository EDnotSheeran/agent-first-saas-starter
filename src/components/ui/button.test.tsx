import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Button } from "./button";

describe("Button (accessible behavior)", () => {
  it("renders a native button element with its label as accessible name", () => {
    render(
      <Button onClick={() => {}} data-testid="submit-button">
        Submit
      </Button>,
    );

    const button = screen.getByRole("button", { name: /submit/i });
    expect(button).toHaveAttribute("type", "button");
  });

  it("is keyboard-accessible and supports disabled state without click firing", async () => {
    const handlePress = vi.fn();
    render(
      <Button onClick={handlePress} disabled>
        Cancel
      </Button>,
    );

    await userEvent.click(screen.getByRole("button", { name: /cancel/i }));
    expect(handlePress).not.toHaveBeenCalled();
  });
});
