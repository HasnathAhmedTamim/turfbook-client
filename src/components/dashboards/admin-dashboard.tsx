"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CircleDollarSign,
  MapPin,
  ShieldCheck,
  UserX,
  Users,
} from "lucide-react";
import { ActivityChart } from "@/components/dashboards/widgets";
import { Table, Td, Th, THead, Tr } from "@/components/ui/data-table";
import { ErrorNote, PageHeader, StatCard } from "@/components/ui/page-kit";
import { Skeleton } from "@/components/ui/skeleton";
import { PaymentStatusBadge } from "@/components/ui/status-badge";
import {
  AdminDashboard as AdminDashboardData,
  AdminPayment,
  getAdminDashboard,
  getAdminPayments,
} from "@/lib/dashboards";

export function AdminDashboard() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getAdminDashboard(), getAdminPayments()])
      .then(([dashboard, paymentList]) => {
        setData(dashboard);
        setPayments(paymentList);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load dashboard"));
  }, []);

  const stats = [
    { label: "Users", value: data?.totalUsers ?? 0, icon: Users },
    { label: "Turfs", value: data?.totalTurfs ?? 0, icon: MapPin },
    { label: "Bookings", value: data?.totalBookings ?? 0, icon: CalendarDays },
    { label: "Revenue", value: `৳${data?.totalRevenue ?? 0}`, icon: CircleDollarSign },
  ];

  const roles = [
    { label: "Players", value: data?.playerUsers ?? 0, icon: Users },
    { label: "Owners", value: data?.ownerUsers ?? 0, icon: MapPin },
    { label: "Admins", value: data?.adminUsers ?? 0, icon: ShieldCheck },
    { label: "Blocked", value: data?.blockedUsers ?? 0, icon: UserX },
  ];

  return (
    <>
      <PageHeader title="System overview" description="Users, turfs, bookings and payments across TurfBook." />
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
            <ActivityChart subtitle="Bookings made across the platform in the last 7 days" data={data.weeklyActivity} />
            <section className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Users by role</h2>
                <Link href="/admin/users" className="text-xs font-medium text-primary hover:underline">
                  Manage
                </Link>
              </div>
              <ul className="mt-4 space-y-2">
                {roles.map(({ label, value, icon: Icon }) => (
                  <li
                    key={label}
                    className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2.5 transition-colors hover:bg-secondary/70"
                  >
                    <span className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Icon className="size-4 text-primary" />
                      {label}
                    </span>
                    <span className="font-semibold tabular-nums">{value}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                {[
                  { label: "Pending", value: data.pendingBookings },
                  { label: "Approved", value: data.approvedBookings },
                  { label: "Cancelled", value: data.cancelledBookings },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-border p-2">
                    <dd className="font-semibold tabular-nums">{item.value}</dd>
                    <dt className="text-[10px] text-muted-foreground">{item.label}</dt>
                  </div>
                ))}
              </dl>
            </section>
          </div>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Latest payments</h2>
              <Link href="/admin/payments" className="text-sm font-medium text-primary hover:underline">
                View all
              </Link>
            </div>
            {payments.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
                No payments yet.
              </p>
            ) : (
              <Table minWidth={560}>
                <THead>
                  <Th>Turf</Th>
                  <Th hide="md">Player</Th>
                  <Th>Amount</Th>
                  <Th>Status</Th>
                </THead>
                <tbody>
                  {payments.slice(0, 5).map((payment) => (
                    <Tr key={payment.id}>
                      <Td className="font-medium">
                        {payment.booking.turf.name}
                        <p className="mt-1 text-xs font-normal text-muted-foreground md:hidden">
                          {payment.booking.player.name}
                        </p>
                      </Td>
                      <Td hide="md">{payment.booking.player.name}</Td>
                      <Td className="font-semibold tabular-nums">৳{payment.amount}</Td>
                      <Td>
                        <PaymentStatusBadge status={payment.status} />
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
