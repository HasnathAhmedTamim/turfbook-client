import { parseError, getCsrfToken } from "@/lib/auth";
import { BookingItem } from "@/lib/bookings";

export type PlayerDashboard = {
  totalBookings: number;
  upcomingBookings: number;
  paidBookings: number;
  totalSpent: number;
  recentBookings: BookingItem[];
  weeklyActivity: Array<{ date: string; label: string; bookings: number }>;
};

export type OwnerDashboard = {
  totalTurfs: number;
  activeTurfs: number;
  pendingRequests: number;
  upcomingBookings: number;
  totalRevenue: number;
  recentRequests: BookingItem[];
  todayRevenue: number;
  approvedRequests: number;
  cancelledRequests: number;
  weeklyActivity: Array<{ date: string; label: string; bookings: number }>;
};

export type AdminDashboard = {
  totalUsers: number;
  blockedUsers: number;
  totalTurfs: number;
  activeTurfs: number;
  totalBookings: number;
  totalPayments: number;
  totalRevenue: number;
  playerUsers: number;
  ownerUsers: number;
  adminUsers: number;
  pendingBookings: number;
  approvedBookings: number;
  cancelledBookings: number;
  weeklyActivity: Array<{ date: string; label: string; bookings: number }>;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: "PLAYER" | "OWNER" | "ADMIN";
  isBlocked: boolean;
  createdAt: string;
};

export type AdminPayment = {
  id: string;
  bookingId: string;
  amount: string;
  currency: string;
  status: "PENDING" | "SUCCEEDED" | "FAILED";
  createdAt: string;
  booking: {
    id: string;
    date: string;
    startHour: number;
    endHour: number;
    turf: { id: string; name: string; location: string };
    player: { id: string; name: string; email: string };
  };
};

async function getDashboard<T>(role: "player" | "owner" | "admin") {
  const response = await fetch(`/api/dashboard/${role}`, {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) throw new Error(await parseError(response));
  const data = (await response.json()) as { dashboard: T };
  return data.dashboard;
}

export function getPlayerDashboard() {
  return getDashboard<PlayerDashboard>("player");
}

export function getOwnerDashboard() {
  return getDashboard<OwnerDashboard>("owner");
}

export function getAdminDashboard() {
  return getDashboard<AdminDashboard>("admin");
}

async function adminRequest<T>(path: string, init: RequestInit = {}) {
  const response = await fetch(`/api/admin${path}`, {
    credentials: "include",
    cache: "no-store",
    ...init,
  });
  if (!response.ok) throw new Error(await parseError(response));
  return (await response.json()) as T;
}

export async function getAdminUsers() {
  const data = await adminRequest<{ users: AdminUser[] }>("/users");
  return data.users;
}

export async function getAdminPayments() {
  const data = await adminRequest<{ payments: AdminPayment[] }>("/payments");
  return data.payments;
}

export async function updateAdminUserRole(
  userId: string,
  role: AdminUser["role"]
) {
  const csrfToken = await getCsrfToken();
  const data = await adminRequest<{ user: AdminUser }>(`/users/${userId}/role`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({ role }),
  });
  return data.user;
}

export async function updateAdminUserBlock(userId: string, isBlocked: boolean) {
  const csrfToken = await getCsrfToken();
  const data = await adminRequest<{ user: AdminUser }>(`/users/${userId}/block`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({ isBlocked }),
  });
  return data.user;
}
