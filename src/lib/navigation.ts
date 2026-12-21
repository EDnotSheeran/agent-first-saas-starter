import { BotIcon, FileTextIcon, HomeIcon, SettingsIcon } from "lucide-react";
import type * as React from "react";

/** Icon component shape accepted by `SidebarMenuButton` (via its `icon` prop). */
export type NavigationIcon = React.ComponentType<React.SVGProps<SVGSVGElement>>;

/** A single item in the primary product navigation. */
export interface NavigationItem {
  label: string;
  href: string;
  icon: NavigationIcon;
  /** When true the target page does not exist yet, so the link is inert. */
  disabled?: boolean;
  /** Accessible description shown for items that cannot be used yet. */
  note?: string;
}

/**
 * Primary product sections rendered by the app shell sidebar.
 * Only `Home` maps to a real route (the dashboard index); the remaining
 * sections are placeholders until their pages ship.
 */
export const navigationItems: readonly NavigationItem[] = [
  { label: "Home", href: "/", icon: HomeIcon },
  {
    label: "Agents",
    href: "/agents",
    icon: BotIcon,
    disabled: true,
    note: "Coming soon",
  },
  {
    label: "Documents",
    href: "/documents",
    icon: FileTextIcon,
    disabled: true,
    note: "Coming soon",
  },
  {
    label: "Settings",
    href: "/settings",
    icon: SettingsIcon,
    disabled: true,
    note: "Coming soon",
  },
];
