"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarDays,
  LayoutDashboard,
  MapPin,
  ShieldCheck,
  Users,
  WalletCards,
} from "lucide-react";
import { AuthUser } from "@/lib/auth";

export const roleLinks: Record<AuthUser["role"], Array<{ href: string; label: string; icon: typeof LayoutDashboard }>> = {
  PLAYER: [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/bookings", label: "My bookings", icon: CalendarDays },
    { href: "/turfs", label: "Browse turfs", icon: MapPin },
  ],
  OWNER: [
    { href: "/owner", label: "Overview", icon: LayoutDashboard },
    { href: "/owner/turfs", label: "My turfs", icon: MapPin },
    { href: "/owner/bookings", label: "Requests", icon: CalendarDays },
  ],
  ADMIN: [
    { href: "/admin", label: "Overview", icon: BarChart3 },
    { href: "/owner/turfs", label: "Turfs", icon: MapPin },
    { href: "/owner/bookings", label: "Bookings", icon: CalendarDays },
    { href: "/admin#users", label: "Users", icon: Users },
    { href: "/admin#payments", label: "Payments", icon: WalletCards },
  ],
};

export function DashboardSidebar({ user }: { user: AuthUser }) {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 border-r border-border bg-card/40 lg:flex lg:flex-col">
      <Link href="/" className="flex h-16 items-center px-6 font-heading text-lg font-semibold">
        Turf<span className="text-primary">Book</span>
      </Link>
      <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
        {roleLinks[user.role].map((item) => {
          const Icon = item.icon;
          const active =
            item.href === getBaseDashboard(user.role)
              ? pathname === item.href
              : pathname.startsWith(item.href);
          return (
            <Link
              key={`${item.label}-${item.href}`}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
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
          <div className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
            {initials(user.name)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <ShieldCheck className="size-3" />
              {user.role}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}

function getBaseDashboard(role: AuthUser["role"]) {
  if (role === "ADMIN") return "/admin";
  if (role === "OWNER") return "/owner";
  return "/dashboard";
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}
