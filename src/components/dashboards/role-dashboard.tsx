"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  MapPin,
  Search,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { ActivityChart, percentage, ProgressRing } from "@/components/dashboards/widgets";
import { useDashboardUser } from "@/components/layout/role-layout";
import { Button } from "@/components/ui/button";
import { Table, Td, Th, THead, Tr } from "@/components/ui/data-table";
import { ErrorNote, PageHeader, StatCard } from "@/components/ui/page-kit";
import { Skeleton } from "@/components/ui/skeleton";
import { BookingStatusBadge } from "@/components/ui/status-badge";
import { formatHour } from "@/lib/bookings";
import {
  getOwnerDashboard,
  getPlayerDashboard,
  OwnerDashboard,
  PlayerDashboard,
} from "@/lib/dashboards";

export function RoleDashboard({ role }: { role: "PLAYER" | "OWNER" }) {
  const user = useDashboardUser();
  const [player, setPlayer] = useState<PlayerDashboard | null>(null);
  const [owner, setOwner] = useState<OwnerDashboard | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const request = role === "PLAYER" ? getPlayerDashboard() : getOwnerDashboard();
    request
      .then((data) => (role === "PLAYER" ? setPlayer(data as PlayerDashboard) : setOwner(data as OwnerDashboard)))
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load dashboard"));
  }, [role]);

  const isPlayer = role === "PLAYER";
  const data = isPlayer ? player : owner;
  const firstName = user.name.trim().split(" ")[0] || "there";

  const stats = isPlayer
    ? [
        { label: "Total bookings", value: player?.totalBookings ?? 0, icon: CalendarDays },
        { label: "Upcoming", value: player?.upcomingBookings ?? 0, icon: TrendingUp },
        { label: "Paid", value: player?.paidBookings ?? 0, icon: CircleDollarSign },
        { label: "Total spent", value: `৳${player?.totalSpent ?? 0}`, icon: Wallet },
      ]
    : [
        { label: "Total turfs", value: owner?.totalTurfs ?? 0, icon: MapPin },
        { label: "Pending requests", value: owner?.pendingRequests ?? 0, icon: ClipboardList },
        { label: "Today's revenue", value: `৳${owner?.todayRevenue ?? 0}`, icon: CircleDollarSign },
        { label: "Total revenue", value: `৳${owner?.totalRevenue ?? 0}`, icon: Wallet },
      ];

  const recent = (isPlayer ? player?.recentBookings : owner?.recentRequests) ?? [];
  const ringPercent = isPlayer
    ? percentage(player?.paidBookings ?? 0, player?.totalBookings ?? 0)
    : percentage(owner?.activeTurfs ?? 0, owner?.totalTurfs ?? 0);

  return (
    <>
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description={
          isPlayer
            ? "Your bookings, payments and upcoming games at a glance."
            : "Requests, revenue and the health of your turfs."
        }
        actions={
          isPlayer ? (
            <Link href="/turfs">
              <Button>
                <Search /> Find a turf
              </Button>
            </Link>
          ) : (
            <Link href="/owner/turfs/new">
              <Button>
                <MapPin /> Add turf
              </Button>
            </Link>
          )
        }
      />
      <ErrorNote message={error} />

      {!data && !error ? (
        <div className="space-y-6" aria-busy="true">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-28 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      ) : null}

      {data ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((stat, index) => (
              <StatCard key={stat.label} index={index} {...stat} />
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.55fr_0.45fr]">
            <ActivityChart
              subtitle={isPlayer ? "Bookings you made in the last 7 days" : "Requests received in the last 7 days"}
              data={data.weeklyActivity}
            />
            <ProgressRing
              label={isPlayer ? "Payment progress" : "Active turfs"}
              percent={ringPercent}
              facts={
                isPlayer
                  ? [
                      { label: "Paid", value: player?.paidBookings ?? 0 },
                      { label: "Total", value: player?.totalBookings ?? 0 },
                    ]
                  : [
                      { label: "Active", value: owner?.activeTurfs ?? 0 },
                      { label: "Approved", value: owner?.approvedRequests ?? 0 },
                    ]
              }
            />
          </div>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">{isPlayer ? "Recent bookings" : "Recent requests"}</h2>
              <Link
                href={isPlayer ? "/dashboard/bookings" : "/owner/bookings"}
                className="text-sm font-medium text-primary hover:underline"
              >
                View all
              </Link>
            </div>
            {recent.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
                Nothing here yet.
              </p>
            ) : (
              <Table minWidth={560}>
                <THead>
                  <Th>Turf</Th>
                  {!isPlayer ? <Th hide="md">Player</Th> : null}
                  <Th hide="md">Date &amp; time</Th>
                  <Th hide="md">Amount</Th>
                  <Th>Status</Th>
                </THead>
                <tbody>
                  {recent.map((booking) => (
                    <Tr key={booking.id}>
                      <Td className="font-medium">
                        {booking.turf.name}
                        <p className="mt-1 text-xs font-normal text-muted-foreground md:hidden">
                          {!isPlayer ? `${booking.player?.name} · ` : ""}
                          {booking.date} · ৳{booking.totalPrice}
                        </p>
                      </Td>
                      {!isPlayer ? <Td hide="md">{booking.player?.name}</Td> : null}
                      <Td hide="md">
                        <p className="whitespace-nowrap">{booking.date}</p>
                        <p className="whitespace-nowrap text-xs text-muted-foreground">
                          {formatHour(booking.startHour)} – {formatHour(booking.endHour)}
                        </p>
                      </Td>
                      <Td hide="md" className="font-semibold tabular-nums">৳{booking.totalPrice}</Td>
                      <Td>
                        <BookingStatusBadge status={booking.status} />
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            )}
          </section>
        </>
      ) : null}
    </>
  );
}
