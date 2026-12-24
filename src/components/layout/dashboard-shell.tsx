"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { AuthUser } from "@/lib/auth";

export function DashboardShell({
  user,
  children,
}: {
  user: AuthUser;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen lg:flex">
      <DashboardSidebar user={user} />
      <main className="min-w-0 flex-1 bg-background">
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur lg:hidden">
          <Link href="/" className="font-heading text-base font-semibold">
            Turf<span className="text-primary">Book</span>
          </Link>
          <div className="flex items-center gap-2">
            {mobileLinks(user.role).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg border border-border px-2.5 py-1.5 text-xs text-muted-foreground"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </header>
        <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </div>
      </main>
    </div>
  );
}

function mobileLinks(role: AuthUser["role"]) {
  if (role === "PLAYER") {
    return [
      { href: "/dashboard", label: "Home" },
      { href: "/dashboard/bookings", label: "Bookings" },
    ];
  }
  if (role === "OWNER") {
    return [
      { href: "/owner", label: "Home" },
      { href: "/owner/bookings", label: "Requests" },
    ];
  }
  return [
    { href: "/admin", label: "Home" },
    { href: "/owner/bookings", label: "Bookings" },
  ];
}
