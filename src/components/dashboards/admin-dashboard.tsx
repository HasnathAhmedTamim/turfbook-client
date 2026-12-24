"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  CircleDollarSign,
  MapPin,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Admin workspace
          </p>
          <h1 className="mt-1 text-3xl font-semibold">System overview</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Monitor users, turfs, bookings, and payments
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => setLogoutOpen(true)}>Log out</Button>
      </div>
      {error ? <p className="text-sm text-destructive" role="alert">{error}</p> : null}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Users", value: stats?.totalUsers ?? 0, icon: Users },
          { label: "Turfs", value: stats?.activeTurfs ?? 0, icon: MapPin },
          { label: "Bookings", value: stats?.totalBookings ?? 0, icon: CalendarDays },
          { label: "Revenue", value: `৳${stats?.totalRevenue ?? 0}`, icon: CircleDollarSign },
        ].map(({ label, value, icon: Icon }) => (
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
              <h2 className="font-semibold">Booking volume</h2>
              <p className="mt-1 text-xs text-muted-foreground">Last 7 days</p>
            </div>
            <TrendingUp className="size-5 text-primary" />
          </div>
          {(() => {
            const activity = stats?.weeklyActivity ?? [];
            const max = Math.max(1, ...activity.map((item) => item.bookings));
            return (
              <div className="mt-8 flex h-44 items-end gap-2 sm:gap-3">
                {activity.map((item) => (
                  <div key={item.date} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                    <span className="text-xs font-medium">{item.bookings}</span>
                    <div
                      className="w-full max-w-10 rounded-t-lg bg-primary"
                      style={{ height: `${Math.max(12, (item.bookings / max) * 100)}%` }}
                    />
                    <span className="text-[10px] text-muted-foreground">{item.label}</span>
                  </div>
                ))}
              </div>
            );
          })()}
        </section>
        <section className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">User roles</h2>
              <p className="mt-1 text-xs text-muted-foreground">Role distribution</p>
            </div>
            <ShieldCheck className="size-5 text-primary" />
          </div>
          <div className="mt-6 space-y-3">
            {[
              ["Players", stats?.playerUsers ?? 0],
              ["Owners", stats?.ownerUsers ?? 0],
              ["Admins", stats?.adminUsers ?? 0],
            ].map(([label, value]) => (
              <div key={String(label)} className="flex items-center justify-between rounded-xl bg-secondary p-3">
                <span className="text-sm text-muted-foreground">{label}</span>
                <span className="font-semibold">{value}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section id="users" className="scroll-mt-28 space-y-4">
        <h2 className="text-xl font-semibold">Users</h2>
        <div className="space-y-3 md:hidden">
          {pagedUsers.map((user) => (
            <article key={user.id} className="space-y-3 rounded-2xl border border-border bg-card p-4">
              <div>
                <p className="font-medium">{user.name}</p>
                <p className="break-all text-sm text-muted-foreground">{user.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  aria-label={`Role for ${user.name}`}
                  className="h-10 flex-1 rounded-md border border-border bg-background px-2"
                  value={user.role}
                  disabled={actingId === user.id}
                  onChange={(event) => onRoleChange(user, event.target.value as AdminUser["role"])}
                >
                  <option value="PLAYER">PLAYER</option>
                  <option value="OWNER">OWNER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
                <Button
                  variant={user.isBlocked ? "outline" : "secondary"}
                  disabled={actingId === user.id}
                  onClick={() => onBlockChange(user)}
                >
                  {user.isBlocked ? "Unblock" : "Block"}
                </Button>
              </div>
            </article>
          ))}
        </div>
        <div className="hidden overflow-x-auto rounded-2xl border border-border md:block">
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

      <section id="payments" className="scroll-mt-28 space-y-4">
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
