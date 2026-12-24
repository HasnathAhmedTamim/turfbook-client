"use client";

import { createContext, ReactNode, Suspense, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DashboardSkeleton, Skeleton } from "@/components/ui/skeleton";
import { AuthUser, getCurrentUser, getDashboardPath } from "@/lib/auth";

const UserContext = createContext<AuthUser | null>(null);

/** The signed-in user, for any page rendered inside a RoleLayout. */
export function useDashboardUser() {
  const user = useContext(UserContext);
  if (!user) throw new Error("useDashboardUser must be used inside RoleLayout");
  return user;
}

function LayoutSkeleton() {
  return (
    <div className="min-h-screen lg:flex" aria-busy="true">
      <aside className="hidden w-64 shrink-0 space-y-3 border-r border-border bg-card/40 p-4 lg:block">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </aside>
      <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <DashboardSkeleton />
        </div>
      </main>
    </div>
  );
}

function RoleLayoutInner({
  allowed,
  children,
}: {
  allowed: AuthUser["role"][];
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const allowedKey = allowed.join(",");

  useEffect(() => {
    let cancelled = false;
    const toLogin = () =>
      router.replace(
        `/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`
      );

    getCurrentUser()
      .then((current) => {
        if (cancelled) return;
        if (!current) return toLogin();
        if (!allowedKey.split(",").includes(current.role)) {
          router.replace(getDashboardPath(current.role));
          return;
        }
        // Keep the same object when nothing changed so child effects do not re-run.
        setUser((prev) =>
          prev && prev.id === current.id && prev.role === current.role ? prev : current
        );
      })
      .catch(() => {
        if (!cancelled) toLogin();
      });

    return () => {
      cancelled = true;
    };
  }, [pathname, allowedKey, router]);

  if (!user) return <LayoutSkeleton />;

  return (
    <UserContext.Provider value={user}>
      <DashboardShell user={user}>{children}</DashboardShell>
    </UserContext.Provider>
  );
}

/**
 * Guards a whole section (/dashboard, /owner, /admin) once, and keeps the sidebar
 * mounted while the pages inside it change. Pages no longer do their own auth.
 */
export function RoleLayout(props: { allowed: AuthUser["role"][]; children: ReactNode }) {
  return (
    <Suspense fallback={<LayoutSkeleton />}>
      <RoleLayoutInner {...props} />
    </Suspense>
  );
}
