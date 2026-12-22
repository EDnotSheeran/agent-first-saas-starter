import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SignUpForm } from "./sign-up-form";

const signUpEmailMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: (path: string) => path }),
}));

vi.mock("@/features/auth/lib/auth-client", () => ({
  authClient: {
    signUp: {
      email: (input: Record<string, unknown>) => signUpEmailMock(input),
    },
  },
}));

const SUCCESSFUL_RESPONSE = { data: { user: {} }, error: null };
const VALID_PASSWORD = "Password123!";

// The labels are queried by their exact `id`, because a regex on visible text
// would also match e.g. "Confirm password" when looking for "Password".
function fieldById(id: string): HTMLElement {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing field with id ${id}`);
  return element;
}

const fillValidForm = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(fieldById("sign-up-name"), "Test User");
  await user.type(fieldById("sign-up-email"), "test@example.com");
  await user.type(fieldById("sign-up-password"), VALID_PASSWORD);
  await user.type(fieldById("sign-up-confirm"), VALID_PASSWORD);
};

describe("SignUpForm", () => {
  it.each([
    [
      "full name is empty",
      "",
      "test@example.com",
      VALID_PASSWORD,
      VALID_PASSWORD,
    ],
    [
      "name has one character",
      "A",
      "test@example.com",
      VALID_PASSWORD,
      VALID_PASSWORD,
    ],
    [
      "email format is invalid",
      "Test User",
      "not-an-email",
      VALID_PASSWORD,
      VALID_PASSWORD,
    ],
    [
      "password is too short",
      "Test User",
      "test@example.com",
      "Pass0!",
      "Pass0!",
    ],
  ])("rejects invalid input (%s) without calling the server", async (_case, name, email, password, confirmPassword) => {
    const user = userEvent.setup();
    signUpEmailMock.mockClear();
    render(<SignUpForm />);

    if (name) await user.type(fieldById("sign-up-name"), name);
    await user.type(fieldById("sign-up-email"), email);
    await user.type(fieldById("sign-up-password"), password);
    await user.type(fieldById("sign-up-confirm"), confirmPassword);

    await user.click(screen.getByRole("button", { name: /Create account/i }));

    expect(signUpEmailMock).not.toHaveBeenCalled();
  });

  it("rejects a confirmation password that does not match without calling the server", async () => {
    const user = userEvent.setup();
    signUpEmailMock.mockClear();
    render(<SignUpForm />);

    await fillValidForm(user);
    await user.clear(fieldById("sign-up-confirm"));
    await user.type(fieldById("sign-up-confirm"), "PassworD123!");

    await user.click(screen.getByRole("button", { name: /Create account/i }));

    expect(signUpEmailMock).not.toHaveBeenCalled();
  });

  it("requires every field before allowing submission", async () => {
    const user = userEvent.setup();
    signUpEmailMock.mockClear();
    render(<SignUpForm />);

    // Submit with all fields untouched.
    await user.click(screen.getByRole("button", { name: /Create account/i }));

    expect(signUpEmailMock).not.toHaveBeenCalled();
  });

  it("submits only email, name and password on valid input", async () => {
    const user = userEvent.setup();
    signUpEmailMock.mockClear();
    signUpEmailMock.mockResolvedValue(SUCCESSFUL_RESPONSE as never);
    render(<SignUpForm />);

    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: /Create account/i }));

    await waitFor(() => expect(signUpEmailMock).toHaveBeenCalledTimes(1));
    // confirmPassword must NOT be forwarded; better-auth derives it server-side.
    expect(signUpEmailMock).toHaveBeenCalledWith({
      email: "test@example.com",
      name: "Test User",
      password: VALID_PASSWORD,
    });
  });

  it("renders a generic error for a failed registration attempt", async () => {
    const user = userEvent.setup();
    signUpEmailMock.mockClear();
    signUpEmailMock.mockResolvedValue({
      data: null,
      error: { message: "Internal error while creating account" },
    } as never);
    render(<SignUpForm />);

    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: /Create account/i }));

    screen.getByText(
      /unable to create your account\. please check the provided information\./i,
    );
  });

  it("shows a pending state while the registration request is in flight", async () => {
    const user = userEvent.setup();
    signUpEmailMock.mockClear();
    let resolveRequest!: (value: typeof SUCCESSFUL_RESPONSE) => void;
    signUpEmailMock.mockReturnValue(
      new Promise<typeof SUCCESSFUL_RESPONSE>((resolve) => {
        resolveRequest = resolve;
      }),
    );

    render(<SignUpForm />);
    await fillValidForm(user);
    await user.click(screen.getByRole("button", { name: /Create account/i }));

    screen.getByText(/Creating your account\.\.\./i);
    expect(
      screen.getByRole("button", { name: /Create account/i }),
    ).toBeDisabled();

    resolveRequest(SUCCESSFUL_RESPONSE);
  });
});
