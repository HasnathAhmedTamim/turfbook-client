"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { Pagination } from "@/components/ui/pagination";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getCurrentUser, getDashboardPath, logoutAccount } from "@/lib/auth";
import { AuthUser } from "@/lib/auth";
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
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [blockOpen, setBlockOpen] = useState(false);
  const [userPage, setUserPage] = useState(1);
  const [paymentPage, setPaymentPage] = useState(1);
  const [adminAccount, setAdminAccount] = useState<AuthUser | null>(null);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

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
        setAdminAccount(user);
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
    setAdminUser(user);
    setBlockOpen(true);
  }

  async function confirmBlockChange() {
    if (!adminUser) return;
    const user = adminUser;
    setActingId(user.id);
    setError("");
    try {
      const updated = await updateAdminUserBlock(user.id, !user.isBlocked);
      setUsers((current) => current.map((item) => item.id === user.id ? updated : item));
      setBlockOpen(false);
      setAdminUser(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update account");
    } finally {
      setActingId("");
    }
  }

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

  const userPageSize = 8;
  const paymentPageSize = 6;
  const userTotalPages = Math.max(1, Math.ceil(users.length / userPageSize));
  const paymentTotalPages = Math.max(1, Math.ceil(payments.length / paymentPageSize));
  const pagedUsers = users.slice((userPage - 1) * userPageSize, userPage * userPageSize);
  const pagedPayments = payments.slice(
    (paymentPage - 1) * paymentPageSize,
    paymentPage * paymentPageSize
  );

  return (
    <DashboardShell user={adminAccount ?? { id: "", name: "Administrator", email: "", role: "ADMIN" }}>
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">Admin dashboard</h1>
        <Button type="button" variant="outline" onClick={() => setLogoutOpen(true)}>Log out</Button>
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
              {pagedUsers.map((user) => (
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
      <Pagination page={userPage} totalPages={userTotalPages} onPageChange={setUserPage} />

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Payments</h2>
        {payments.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
            No payments yet.
          </p>
        ) : (
          <div className="space-y-3">
            {pagedPayments.map((payment) => (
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
      <Pagination
        page={paymentPage}
        totalPages={paymentTotalPages}
        onPageChange={setPaymentPage}
      />
      <ConfirmDialog
        open={blockOpen}
        title={adminUser?.isBlocked ? "Unblock this user?" : "Block this user?"}
        description={
          adminUser?.isBlocked
            ? "This user will regain access to TurfBook."
            : "This user will lose access to TurfBook until they are unblocked."
        }
        confirmLabel={adminUser?.isBlocked ? "Unblock" : "Block"}
        destructive={!adminUser?.isBlocked}
        loading={Boolean(adminUser && actingId === adminUser.id)}
        onConfirm={confirmBlockChange}
        onClose={() => {
          setBlockOpen(false);
          setAdminUser(null);
        }}
      />
      <ConfirmDialog
        open={logoutOpen}
        title="Log out of TurfBook?"
        description="You will need to sign in again to access the admin dashboard."
        confirmLabel="Log out"
        destructive
        loading={loggingOut}
        onConfirm={onLogout}
        onClose={() => setLogoutOpen(false)}
      />
    </div>
    </DashboardShell>
  );
}
