"use client";

import { ReactNode, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import {
  DashboardSidebar,
  isActiveLink,
  roleLinks,
} from "@/components/layout/dashboard-sidebar";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { AuthUser, logoutAccount } from "@/lib/auth";

export function DashboardShell({
  user,
  children,
}: {
  user: AuthUser;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function onLogout() {
    setLoggingOut(true);
    try {
      await logoutAccount();
      router.replace("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
      setLogoutOpen(false);
    }
  }

  return (
    <div className="min-h-screen lg:flex">
      <DashboardSidebar user={user} onLogout={() => setLogoutOpen(true)} />
      <main className="min-w-0 flex-1 bg-background">
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur lg:hidden">
          <Link href="/" className="font-heading text-base font-semibold">
            Turf<span className="text-primary">Book</span>
          </Link>
          <button
            type="button"
            onClick={() => setLogoutOpen(true)}
            title="Log out"
            aria-label="Log out"
            className="flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:text-destructive"
          >
            <LogOut className="size-4" />
          </button>
        </header>
        <nav
          aria-label="Dashboard sections"
          className="no-scrollbar sticky top-14 z-30 flex gap-2 overflow-x-auto border-b border-border bg-background/95 px-4 py-2 backdrop-blur lg:hidden"
        >
          {roleLinks[user.role].map((link) => {
            const Icon = link.icon;
            const active = isActiveLink(pathname, user.role, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground"
                }`}
              >
                <Icon className="size-3.5" />
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {/* key={pathname} replays the enter animation on every page change */}
          <div
            key={pathname}
            className="mx-auto max-w-6xl space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300"
          >
            {children}
          </div>
        </div>
      </main>
      <ConfirmDialog
        open={logoutOpen}
        title="Log out of TurfBook?"
        description="You will need to sign in again to access your bookings and dashboard."
        confirmLabel="Log out"
        destructive
        loading={loggingOut}
        onConfirm={onLogout}
        onClose={() => setLogoutOpen(false)}
      />
    </div>
  );
}
