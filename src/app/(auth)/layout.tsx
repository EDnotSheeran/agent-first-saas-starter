import { Card } from "@/components/ui/card";

/**
 * Auth pages layout (TASK-00018).
 *
 * Centers a single auth card on the page. Deliberately minimal: no app chrome
 * or navigation, so unauthenticated visitors see only the requested flow.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex flex-1 min-w-full items-center justify-center px-4 py-16">
      <Card className="w-full max-w-md">{children}</Card>
    </main>
  );
}
