"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AuthUser, getCurrentUser, getDashboardPath } from "@/lib/auth";

export function Footer() {
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  return (
    <footer className="border-t border-border bg-secondary">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-lg font-semibold">
            Turf<span className="text-primary">Book</span>
          </p>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Find a turf, book your slot, and get your team on the pitch.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          {user ? (
            <Link href={getDashboardPath(user.role)} className="hover:text-foreground">
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="hover:text-foreground">
                Sign in
              </Link>
              <Link href="/register" className="hover:text-foreground">
                Register
              </Link>
            </>
          )}
          <Link href="/#turfs" className="hover:text-foreground">
            Turfs
          </Link>
        </div>
      </div>
    </footer>
  );
}
