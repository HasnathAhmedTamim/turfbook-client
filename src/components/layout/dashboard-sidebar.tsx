"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarDays,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MapPin,
  Search,
  ShieldCheck,
  Users,
  WalletCards,
} from "lucide-react";
import type { ComponentType } from "react";
import { AuthUser } from "@/lib/auth";

export type NavItem = {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
};

/** One source of truth for what each role can reach. */
export const roleLinks: Record<AuthUser["role"], NavItem[]> = {
  PLAYER: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/bookings", label: "My bookings", icon: CalendarDays },
    { href: "/turfs", label: "Browse turfs", icon: Search },
  ],
  OWNER: [
    { href: "/owner", label: "Overview", icon: LayoutDashboard },
    { href: "/owner/turfs", label: "My turfs", icon: MapPin },
    { href: "/owner/bookings", label: "Requests", icon: ClipboardList },
  ],
  ADMIN: [
    { href: "/admin", label: "Overview", icon: BarChart3 },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/turfs", label: "Turfs", icon: MapPin },
    { href: "/admin/bookings", label: "Bookings", icon: CalendarDays },
    { href: "/admin/payments", label: "Payments", icon: WalletCards },
  ],
};

const baseDashboard: Record<AuthUser["role"], string> = {
  PLAYER: "/dashboard",
  OWNER: "/owner",
  ADMIN: "/admin",
};

export function isActiveLink(pathname: string, role: AuthUser["role"], href: string) {
  if (href === baseDashboard[role]) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DashboardSidebar({
  user,
  onLogout,
}: {
  user: AuthUser;
  onLogout: () => void;
}) {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-card/40 lg:flex">
      <Link href="/" className="flex h-16 items-center px-6 font-heading text-lg font-semibold">
        Turf<span className="text-primary">Book</span>
      </Link>
      <nav className="flex flex-1 flex-col gap-1 px-3 py-4" aria-label="Dashboard">
        {roleLinks[user.role].map((item) => {
          const Icon = item.icon;
          const active = isActiveLink(pathname, user.role, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-200 ${
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:translate-x-0.5 hover:bg-secondary hover:text-foreground"
              }`}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="m-3 rounded-xl border border-border bg-secondary p-3">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
            {initials(user.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <ShieldCheck className="size-3" />
              {user.role.charAt(0) + user.role.slice(1).toLowerCase()}
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Log out"
            aria-label="Log out"
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}
