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
    await logoutAccount();
    router.replace("/login");
    router.refresh();
  }

  if (loading) return <p className="text-sm text-muted-foreground">Loading dashboard...</p>;
  if (error) return <p className="text-sm text-destructive" role="alert">{error}</p>;
  if (!user) return null;

  const stats = role === "PLAYER"
    ? [
        ["Total bookings", player?.totalBookings ?? 0],
        ["Upcoming", player?.upcomingBookings ?? 0],
        ["Paid", player?.paidBookings ?? 0],
        ["Total spent", `৳${player?.totalSpent ?? 0}`],
      ]
    : [
        ["Total turfs", owner?.totalTurfs ?? 0],
        ["Active turfs", owner?.activeTurfs ?? 0],
        ["Pending requests", owner?.pendingRequests ?? 0],
        ["Total revenue", `৳${owner?.totalRevenue ?? 0}`],
      ];

  const recent = role === "PLAYER" ? player?.recentBookings ?? [] : owner?.recentRequests ?? [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold">
            {role === "PLAYER" ? "Player dashboard" : "Owner dashboard"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Signed in as {user.name}
          </p>
        </div>
        <Button type="button" variant="outline" onClick={onLogout}>Log out</Button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <article key={String(label)} className="rounded-2xl border border-border bg-card p-5">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="mt-2 text-2xl font-semibold">{value}</p>
          </article>
        ))}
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
        <h2 className="text-xl font-semibold">
          {role === "PLAYER" ? "Recent bookings" : "Recent requests"}
        </h2>
        {recent.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
            No bookings yet.
          </p>
        ) : (
          recent.map((booking) => (
            <article key={booking.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-col gap-1 sm:flex-row sm:justify-between">
                <div>
                  <p className="font-medium">{booking.turf.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {booking.turf.location} · {booking.date} · {formatHour(booking.startHour)} – {formatHour(booking.endHour)}
                  </p>
                  {role === "OWNER" ? (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {booking.player?.name}
                    </p>
                  ) : null}
                </div>
                <p className="text-sm text-muted-foreground">
                  ৳{booking.totalPrice} · {bookingStatusLabel(booking.status)}
                </p>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
