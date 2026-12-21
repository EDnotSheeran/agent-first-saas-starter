"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type * as React from "react";

import { ThemeToggle } from "@/components/theme-toggle";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { navigationItems } from "@/lib/navigation";

/** Primary product navigation rendered from the typed config in src/lib/navigation.ts. */
function AppNavigation() {
  const pathname = usePathname();

  return (
    <SidebarGroup>
      <SidebarMenu>
        {navigationItems.map((item) => {
          // Items whose pages do not exist yet stay inert and visibly marked.
          if (item.disabled) {
            return (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton disabled aria-disabled>
                  <item.icon />
                  <span>{item.label}</span>
                </SidebarMenuButton>
                <SidebarMenuBadge>
                  {item.note ?? "Coming soon"}
                </SidebarMenuBadge>
              </SidebarMenuItem>
            );
          }

          return (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                render={<Link href={item.href} />}
                isActive={pathname === item.href}
              >
                <item.icon />
                <span>{item.label}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}

/**
 * Application shell: collapsible sidebar, responsive drawer for mobile (rendered by `Sidebar` itself via the built-in Sheet), a header that carries the theme toggle, and the page content slot.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  // The sidebar starts expanded; `SidebarTrigger` (or Cmd/Ctrl+B) toggles it to the icon rail.
  return (
    <SidebarProvider defaultOpen>
      <Sidebar collapsible="icon">
        <SidebarContent>
          <AppNavigation />
        </SidebarContent>
      </Sidebar>

      <SidebarInset>
        <header className="flex shrink-0 items-center border-b px-4 py-2.5">
          <SidebarTrigger className="-ml-1" />
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </header>

        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
