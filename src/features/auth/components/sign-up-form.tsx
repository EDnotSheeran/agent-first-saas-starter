"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/features/auth/lib/auth-client";

const signUpSchema = z
  .object({
    name: z.string().min(2, "Name must contain at least 2 characters."),
    email: z.email("Enter a valid email address."),
    password: z.string().min(8, "Password must contain at least 8 characters."),
    confirmPassword: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Passwords do not match.",
      });
    }
  });

type SignUpFormValues = z.infer<typeof signUpSchema>;

/**
 * Generic copy shown for any server-side failure. better-auth error payloads
 * are never surfaced verbatim because they can leak account internals (e.g.,
 * whether the email is already registered).
 */
const GENERIC_SERVER_ERROR =
  "Unable to create your account. Please check the provided information.";

export function SignUpForm() {
  const router = useRouter();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const form = useForm<SignUpFormValues>({
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
    resolver: zodResolver(signUpSchema),
    mode: "onSubmit",
    shouldFocusError: true,
  });

  const isSubmitting = form.formState.isSubmitting;

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      const result = await authClient.signUp.email({
        email: values.email,
        name: values.name,
        password: values.password,
      });

      if (result?.error) {
        setServerError(GENERIC_SERVER_ERROR);
        return;
      }

      router.push("/");
    } catch {
      setServerError(GENERIC_SERVER_ERROR);
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="grid gap-2">
        <Label htmlFor="sign-up-name">Full name</Label>
        <Input
          id="sign-up-name"
          type="text"
          autoComplete="name"
          aria-invalid={!!form.formState.errors.name}
          aria-describedby={
            form.formState.errors.name ? "sign-up-name-error" : undefined
          }
          {...form.register("name")}
        />
        {form.formState.errors.name ? (
          <p
            id="sign-up-name-error"
            className="text-destructive text-sm"
            role="alert"
          >
            {form.formState.errors.name.message}
          </p>
        ) : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="sign-up-email">Email</Label>
        <Input
          id="sign-up-email"
          type="email"
          autoComplete="email"
          aria-invalid={!!form.formState.errors.email}
          aria-describedby={
            form.formState.errors.email ? "sign-up-email-error" : undefined
          }
          {...form.register("email")}
        />
        {form.formState.errors.email ? (
          <p
            id="sign-up-email-error"
            className="text-destructive text-sm"
            role="alert"
          >
            {form.formState.errors.email.message}
          </p>
        ) : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="sign-up-password">Password</Label>
        <Input
          id="sign-up-password"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!form.formState.errors.password}
          aria-describedby={
            form.formState.errors.password
              ? "sign-up-password-error"
              : undefined
          }
          {...form.register("password")}
        />
        {form.formState.errors.password ? (
          <p
            id="sign-up-password-error"
            className="text-destructive text-sm"
            role="alert"
          >
            {form.formState.errors.password.message}
          </p>
        ) : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="sign-up-confirm">Confirm password</Label>
        <Input
          id="sign-up-confirm"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!form.formState.errors.confirmPassword}
          aria-describedby={
            form.formState.errors.confirmPassword
              ? "sign-up-confirm-error"
              : undefined
          }
          {...form.register("confirmPassword")}
        />
        {form.formState.errors.confirmPassword ? (
          <p
            id="sign-up-confirm-error"
            className="text-destructive text-sm"
            role="alert"
          >
            {form.formState.errors.confirmPassword.message}
          </p>
        ) : null}
      </div>

      {serverError ? (
        <p className="text-destructive text-sm" role="alert">
          {serverError}
        </p>
      ) : null}

      <Button type="submit" disabled={isSubmitting}>
        Create account
      </Button>

      <p aria-live="polite" className="text-muted-foreground text-sm">
        {isSubmitting ? "Creating your account..." : ""}
      </p>
    </form>
  );
}
