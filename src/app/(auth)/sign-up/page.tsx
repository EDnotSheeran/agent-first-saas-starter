import type { Metadata } from "next";

import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SignUpForm } from "@/features/auth/components/sign-up-form";

export const metadata: Metadata = {
  title: "Sign Up | Agent-First SaaS Starter",
  description: "Create an account with email and password.",
};

export default function SignUpPage() {
  return (
    <>
      <CardHeader>
        <CardTitle>Create an account</CardTitle>
        <CardDescription>
          Sign up with your email. We generate a unique username from your name.
        </CardDescription>
      </CardHeader>
      <CardContent className="pb-6">
        <SignUpForm />
      </CardContent>
    </>
  );
}
