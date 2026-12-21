import type { Metadata } from "next";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Agent-First SaaS Starter",
  description:
    "Next.js App Router foundation with an approved Shadcn UI design system.",
};

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl flex flex-col gap-6 px-4 py-12">
      <header className="flex items-center justify-between">
        <h1 className="text-foreground text-2xl font-semibold tracking-tight">
          Agent-First SaaS Starter
        </h1>
        <ThemeToggle />
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Design system ready</CardTitle>
          <CardDescription>
            The approved Shadcn UI preset is installed. Semantic tokens are
            available in Light, Dark and System themes.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-muted-foreground text-sm">
            Buttons, cards and form controls follow the same visual language.
          </p>
          <Button type="button">Primary action</Button>
        </CardContent>
        <CardFooter className="border-t border-border pt-3 text-xs text-muted-foreground">
          Switch themes with the control in the header above.
        </CardFooter>
      </Card>
    </main>
  );
}
