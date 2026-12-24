"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DashboardSidebar, roleLinks } from "@/components/layout/dashboard-sidebar";
import { AuthUser } from "@/lib/auth";

export function DashboardShell({
  user,
  children,
}: {
  user: AuthUser;
  children: ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen lg:flex">
      <DashboardSidebar user={user} />
      <main className="min-w-0 flex-1 bg-background">
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur lg:hidden">
          <Link href="/" className="font-heading text-base font-semibold">
            Turf<span className="text-primary">Book</span>
          </Link>
        </header>
        <nav
          aria-label="Dashboard sections"
          className="sticky top-14 z-30 flex gap-2 overflow-x-auto border-b border-border bg-background/95 px-4 py-2 backdrop-blur lg:hidden"
        >
          {roleLinks[user.role].map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={`${link.label}-${link.href}`}
                href={link.href}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </div>
      </main>
    </div>
  );
}
