"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthUser, getCurrentUser, getDashboardPath } from "@/lib/auth";

const links = [
  { href: "/turfs", label: "Turfs" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#owners", label: "Owners" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="font-heading text-lg font-semibold tracking-tight">
          Turf<span className="text-primary">Book</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              {user.role === "PLAYER" ? (
                <Link href="/dashboard/bookings" className="text-sm text-muted-foreground hover:text-foreground">
                  Bookings
                </Link>
              ) : null}
              {user.role === "OWNER" || user.role === "ADMIN" ? (
                <>
                  <Link href="/owner/turfs" className="text-sm text-muted-foreground hover:text-foreground">
                    My turfs
                  </Link>
                  <Link href="/owner/bookings" className="text-sm text-muted-foreground hover:text-foreground">
                    Requests
                  </Link>
                </>
              ) : null}
              <Link
                href={getDashboardPath(user.role)}
                className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3 transition-colors hover:border-primary/40"
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {initials(user.name)}
                </span>
                <span className="max-w-24 truncate text-sm font-medium">{user.name}</span>
                <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                  {user.role}
                </span>
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground">
                Sign in
              </Link>
              <Link href="/register">
                <Button>Register</Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex size-9 items-center justify-center rounded-lg border md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-border px-4 py-4 transition-all duration-300 md:hidden">
          <div className="flex flex-col gap-3">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-muted-foreground"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                  <span className="flex size-9 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                    {initials(user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.role}</p>
                  </div>
                </div>
                {user.role === "PLAYER" ? (
                  <Link href="/dashboard/bookings" onClick={() => setOpen(false)}>
                    Bookings
                  </Link>
                ) : null}
                {user.role === "OWNER" || user.role === "ADMIN" ? (
                  <>
                    <Link href="/owner/turfs" onClick={() => setOpen(false)}>
                      My turfs
                    </Link>
                    <Link href="/owner/bookings" onClick={() => setOpen(false)}>
                      Requests
                    </Link>
                  </>
                ) : null}
                <Link href={getDashboardPath(user.role)} onClick={() => setOpen(false)}>
                  <Button className="w-full">Dashboard</Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setOpen(false)}>
                  Sign in
                </Link>
                <Link href="/register" onClick={() => setOpen(false)}>
                  <Button className="w-full">Register</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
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
