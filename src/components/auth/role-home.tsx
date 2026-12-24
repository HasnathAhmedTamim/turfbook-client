"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  AuthUser,
  getCurrentUser,
  getDashboardPath,
  logoutAccount,
} from "@/lib/auth";

export function RoleHome({
  allowedRole,
  title,
}: {
  allowedRole: AuthUser["role"];
  title: string;
}) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCurrentUser()
      .then((currentUser) => {
        if (!currentUser) {
          router.replace(`/login?next=/${allowedRole === "PLAYER" ? "dashboard" : allowedRole.toLowerCase()}`);
          return;
        }

        if (currentUser.role !== allowedRole) {
          router.replace(getDashboardPath(currentUser.role));
          return;
        }

        setUser(currentUser);
      })
      .catch(() => {
        setError("Could not load your account");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [allowedRole, router]);

  async function onLogout() {
    await logoutAccount();
    router.replace("/login");
    router.refresh();
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading your account...</p>;
  }

  if (error) {
    return <p className="text-sm text-destructive">{error}</p>;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p className="text-muted-foreground">
        Signed in as {user.name} ({user.role})
      </p>
      {user.role === "PLAYER" ? (
        <Link href="/dashboard/bookings">
          <Button>My bookings</Button>
        </Link>
      ) : null}
      {user.role === "OWNER" ? (
        <div className="flex flex-wrap gap-3">
          <Link href="/owner/turfs">
            <Button>Manage turfs</Button>
          </Link>
          <Link href="/owner/bookings">
            <Button variant="outline">Booking requests</Button>
          </Link>
        </div>
      ) : null}
      <Button type="button" variant="outline" onClick={onLogout}>
        Log out
      </Button>
    </div>
  );
}
