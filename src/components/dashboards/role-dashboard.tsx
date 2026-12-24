"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  CircleDollarSign,
  MapPin,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import {
  AuthUser,
  getCurrentUser,
  getDashboardPath,
  logoutAccount,
} from "@/lib/auth";
import {
  getOwnerDashboard,
  getPlayerDashboard,
  OwnerDashboard,
  PlayerDashboard,
} from "@/lib/dashboards";
import { bookingStatusLabel, formatHour } from "@/lib/bookings";

export function RoleDashboard({ role }: { role: "PLAYER" | "OWNER" }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [player, setPlayer] = useState<PlayerDashboard | null>(null);
  const [owner, setOwner] = useState<OwnerDashboard | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const currentUser = await getCurrentUser();
        if (!currentUser) {
          router.replace(`/login?next=${role === "PLAYER" ? "/dashboard" : "/owner"}`);
          return;
        }
        if (currentUser.role !== role) {
          router.replace(getDashboardPath(currentUser.role));
          return;
        }
        setUser(currentUser);
        if (role === "PLAYER") {
          setPlayer(await getPlayerDashboard());
        } else {
          setOwner(await getOwnerDashboard());
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load dashboard");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [role, router]);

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

  if (loading) {
    return (
      <div className="min-h-screen lg:flex">
        <aside className="hidden w-64 border-r border-border bg-card/40 lg:block" />
        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <DashboardSkeleton />
        </main>
      </div>
    );
  }
  if (error) return <p className="p-8 text-sm text-destructive" role="alert">{error}</p>;
  if (!user) return null;

  const stats = role === "PLAYER"
    ? [
        { label: "Total bookings", value: player?.totalBookings ?? 0, icon: CalendarDays },
        { label: "Upcoming", value: player?.upcomingBookings ?? 0, icon: TrendingUp },
        { label: "Paid", value: player?.paidBookings ?? 0, icon: CircleDollarSign },
        { label: "Total spent", value: `৳${player?.totalSpent ?? 0}`, icon: CircleDollarSign },
      ]
    : [
        { label: "Total turfs", value: owner?.totalTurfs ?? 0, icon: MapPin },
        { label: "Active turfs", value: owner?.activeTurfs ?? 0, icon: TrendingUp },
        { label: "Pending requests", value: owner?.pendingRequests ?? 0, icon: CalendarDays },
        { label: "Total revenue", value: `৳${owner?.totalRevenue ?? 0}`, icon: CircleDollarSign },
      ];

  const recent = role === "PLAYER" ? player?.recentBookings ?? [] : owner?.recentRequests ?? [];

  const paidPercent =
    role === "PLAYER"
      ? percentage(player?.paidBookings ?? 0, player?.totalBookings ?? 0)
      : percentage(owner?.activeTurfs ?? 0, owner?.totalTurfs ?? 0);
  const weeklyActivity =
    role === "PLAYER" ? player?.weeklyActivity ?? [] : owner?.weeklyActivity ?? [];
  const maxWeeklyBookings = Math.max(
    1,
    ...weeklyActivity.map((item) => item.bookings)
  );

  return (
    <DashboardShell user={user}>
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            {role} workspace
          </p>
          <h1 className="mt-1 text-3xl font-semibold">
            {role === "PLAYER" ? "Player dashboard" : "Owner dashboard"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Good to see you, {firstName(user.name)}
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => setLogoutOpen(true)}>Log out</Button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <article key={label} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">{label}</p>
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-semibold">{value}</p>
          </article>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.55fr_0.45fr]">
        <section className="min-h-72 rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Booking activity</h2>
              <p className="mt-1 text-xs text-muted-foreground">Last 7 days</p>
            </div>
            <TrendingUp className="size-5 text-primary" />
          </div>
          <div className="mt-8 flex h-44 items-end gap-2 sm:gap-3">
            {weeklyActivity.map((item) => (
              <div key={item.date} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-xs font-medium">{item.bookings}</span>
                <div
                  className="w-full max-w-10 rounded-t-lg bg-primary transition-all"
                  style={{
                    height: `${Math.max(12, (item.bookings / maxWeeklyBookings) * 100)}%`,
                  }}
                />
                <span className="text-[10px] text-muted-foreground">{item.label}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="flex min-h-72 flex-col justify-between rounded-2xl border border-border bg-card p-5">
          <div>
            <p className="text-xs text-muted-foreground">
              {role === "PLAYER" ? "Payment progress" : "Active turf progress"}
            </p>
            <p className="mt-2 text-3xl font-semibold">{paidPercent}%</p>
          </div>
          <div
            className="mx-auto flex size-32 items-center justify-center rounded-full"
            style={{ background: `conic-gradient(var(--primary) ${paidPercent * 3.6}deg, var(--secondary) 0deg)` }}
          >
            <div className="flex size-24 items-center justify-center rounded-full bg-card text-center">
              <TrendingUp className="size-7 text-primary" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-secondary p-3">
              <p className="text-[10px] text-muted-foreground">
                {role === "PLAYER" ? "Paid" : "Active"}
              </p>
              <p className="mt-1 font-semibold">
                {role === "PLAYER" ? player?.paidBookings ?? 0 : owner?.activeTurfs ?? 0}
              </p>
            </div>
            <div className="rounded-xl bg-secondary p-3">
              <p className="text-[10px] text-muted-foreground">
                {role === "PLAYER" ? "Total" : "Requests"}
              </p>
              <p className="mt-1 font-semibold">
                {role === "PLAYER" ? player?.totalBookings ?? 0 : owner?.pendingRequests ?? 0}
              </p>
            </div>
          </div>
        </section>
      </div>

      <div className="flex flex-wrap gap-3">
        {role === "PLAYER" ? (
          <>
            <Link href="/turfs"><Button>Browse turfs</Button></Link>
            <Link href="/dashboard/bookings"><Button variant="outline">My bookings</Button></Link>
          </>
        ) : (
          <>
            <Link href="/owner/turfs"><Button>Manage turfs</Button></Link>
            <Link href="/owner/bookings"><Button variant="outline">Booking requests</Button></Link>
          </>
        )}
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">
              {role === "PLAYER" ? "Recent bookings" : "Recent requests"}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Latest activity across your account
            </p>
          </div>
          <Link
            href={role === "PLAYER" ? "/dashboard/bookings" : "/owner/bookings"}
            className="text-sm font-medium text-primary"
          >
            View all
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
            No bookings yet.
          </p>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border bg-card">
            {recent.map((booking, index) => (
            <article
              key={booking.id}
              className={`p-4 sm:px-5 ${index > 0 ? "border-t border-border" : ""}`}
            >
              <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <CalendarDays className="size-4" />
                    </span>
                    <div>
                      <p className="font-medium">{booking.turf.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {booking.turf.location}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {booking.date} · {formatHour(booking.startHour)} – {formatHour(booking.endHour)}
                  </p>
                  {role === "OWNER" ? (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {booking.player?.name}
                    </p>
                  ) : null}
                </div>
                <div className="sm:text-right">
                  <p className="font-semibold">৳{booking.totalPrice}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {bookingStatusLabel(booking.status)}
                  </p>
                </div>
              </div>
            </article>
            ))}
          </div>
        )}
      </section>
    </div>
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
    </DashboardShell>
  );
}

function percentage(value: number, total: number) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

function firstName(name: string) {
  return name.trim().split(" ")[0] || "there";
}
