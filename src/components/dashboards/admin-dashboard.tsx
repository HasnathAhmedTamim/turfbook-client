"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getCurrentUser, getDashboardPath, logoutAccount } from "@/lib/auth";
import {
  AdminDashboard as AdminDashboardData,
  AdminPayment,
  AdminUser,
  getAdminDashboard,
  getAdminPayments,
  getAdminUsers,
  updateAdminUserBlock,
  updateAdminUserRole,
} from "@/lib/dashboards";

export function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<AdminDashboardData | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const user = await getCurrentUser();
        if (!user) {
          router.replace("/login?next=/admin");
          return;
        }
        if (user.role !== "ADMIN") {
          router.replace(getDashboardPath(user.role));
          return;
        }
        const [dashboard, adminUsers, adminPayments] = await Promise.all([
          getAdminDashboard(),
          getAdminUsers(),
          getAdminPayments(),
        ]);
        setStats(dashboard);
        setUsers(adminUsers);
        setPayments(adminPayments);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load admin dashboard");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [router]);

  async function onRoleChange(user: AdminUser, role: AdminUser["role"]) {
    if (role === user.role) return;
    setActingId(user.id);
    setError("");
    try {
      const updated = await updateAdminUserRole(user.id, role);
      setUsers((current) => current.map((item) => item.id === user.id ? updated : item));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change role");
    } finally {
      setActingId("");
    }
  }

  async function onBlockChange(user: AdminUser) {
    setActingId(user.id);
    setError("");
    try {
      const updated = await updateAdminUserBlock(user.id, !user.isBlocked);
      setUsers((current) => current.map((item) => item.id === user.id ? updated : item));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update account");
    } finally {
      setActingId("");
    }
  }

  async function onLogout() {
    await logoutAccount();
    router.replace("/login");
    router.refresh();
  }

  if (loading) return <p className="text-sm text-muted-foreground">Loading admin dashboard...</p>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">Admin dashboard</h1>
        <Button type="button" variant="outline" onClick={onLogout}>Log out</Button>
      </div>
      {error ? <p className="text-sm text-destructive" role="alert">{error}</p> : null}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Users", stats?.totalUsers ?? 0],
          ["Blocked", stats?.blockedUsers ?? 0],
          ["Turfs", stats?.activeTurfs ?? 0],
          ["Bookings", stats?.totalBookings ?? 0],
          ["Payments", stats?.totalPayments ?? 0],
          ["Revenue", `৳${stats?.totalRevenue ?? 0}`],
        ].map(([label, value]) => (
          <article key={String(label)} className="rounded-2xl border border-border bg-card p-5">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="mt-2 text-2xl font-semibold">{value}</p>
          </article>
        ))}
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Users</h2>
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-card text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 font-medium">{user.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{user.email}</td>
                  <td className="px-4 py-3">
                    <select
                      className="rounded-md border border-border bg-background px-2 py-1"
                      value={user.role}
                      disabled={actingId === user.id}
                      onChange={(event) => onRoleChange(user, event.target.value as AdminUser["role"])}
                    >
                      <option value="PLAYER">PLAYER</option>
                      <option value="OWNER">OWNER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      variant={user.isBlocked ? "outline" : "secondary"}
                      disabled={actingId === user.id}
                      onClick={() => onBlockChange(user)}
                    >
                      {user.isBlocked ? "Unblock" : "Block"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Payments</h2>
        {payments.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
            No payments yet.
          </p>
        ) : (
          <div className="space-y-3">
            {payments.map((payment) => (
              <article key={payment.id} className="rounded-2xl border border-border bg-card p-5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-medium">{payment.booking.turf.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {payment.booking.player.name} · {payment.booking.date}
                    </p>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    ৳{payment.amount} · {payment.status}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
