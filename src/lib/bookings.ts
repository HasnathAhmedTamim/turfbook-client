import { getCsrfToken, parseError } from "@/lib/auth";

export type BookingStatus =
  | "PENDING_PAYMENT"
  | "PAID"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "COMPLETED"
  | "CANCELLED"
  | "PAYMENT_FAILED";

export type PaymentStatus = "PENDING" | "SUCCEEDED" | "FAILED";

export type BookingItem = {
  id: string;
  turfId: string;
  playerId: string;
  date: string;
  startHour: number;
  endHour: number;
  totalPrice: string;
  status: BookingStatus;
  turf: {
    id: string;
    name: string;
    location: string;
    ownerId: string;
    pricePerHour: string;
  };
  player: {
    id: string;
    name: string;
    email: string;
  };
  payment: {
    status: PaymentStatus;
    amount: string;
    currency: string;
  } | null;
};

export function paymentStatusLabel(status: PaymentStatus | null | undefined) {
  if (status === "SUCCEEDED") return "Payment successful";
  if (status === "FAILED") return "Payment failed";
  if (status === "PENDING") return "Payment pending";
  return "Payment not started";
}

export type TurfSlot = {
  startHour: number;
  endHour: number;
  available: boolean;
};

export function formatHour(hour: number) {
  const normalized = hour % 24;
  const period = normalized >= 12 ? "PM" : "AM";
  const displayHour = normalized === 0 ? 12 : normalized > 12 ? normalized - 12 : normalized;
  return `${displayHour}:00 ${period}`;
}

export function bookingStatusLabel(status: BookingStatus) {
  switch (status) {
    case "PENDING_PAYMENT":
      return "Waiting for payment";
    case "PAID":
      return "Paid";
    case "PENDING_APPROVAL":
      return "Waiting for owner";
    case "APPROVED":
      return "Approved";
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
      return "Cancelled";
    case "PAYMENT_FAILED":
      return "Payment failed";
  }
}

export async function getTurfSlots(turfId: string, date: string) {
  const response = await fetch(`/api/turfs/${turfId}/slots?date=${encodeURIComponent(date)}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json() as Promise<{
    success: boolean;
    date: string;
    slots: TurfSlot[];
    pricePerHour: string;
  }>;
}

export async function createBooking(input: {
  turfId: string;
  date: string;
  startHour: number;
  endHour: number;
}) {
  const csrfToken = await getCsrfToken();
  const response = await fetch("/api/bookings", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json() as Promise<{ success: boolean; booking: BookingItem }>;
}

export async function getMyBookings() {
  const response = await fetch("/api/bookings/mine", {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json() as Promise<{ success: boolean; bookings: BookingItem[] }>;
}

export async function getOwnerBookings() {
  const response = await fetch("/api/bookings/owner", {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json() as Promise<{ success: boolean; bookings: BookingItem[] }>;
}

async function patchBooking(path: string) {
  const csrfToken = await getCsrfToken();
  const response = await fetch(path, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "X-CSRF-Token": csrfToken,
    },
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json() as Promise<{ success: boolean; booking: BookingItem }>;
}

export function cancelBooking(id: string) {
  return patchBooking(`/api/bookings/${id}/cancel`);
}

export function approveBooking(id: string) {
  return patchBooking(`/api/bookings/${id}/approve`);
}

export function declineBooking(id: string) {
  return patchBooking(`/api/bookings/${id}/decline`);
}

export async function startCheckout(bookingId: string) {
  const csrfToken = await getCsrfToken();
  const response = await fetch("/api/payments/checkout", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({ bookingId }),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json() as Promise<{
    success: boolean;
    url: string | null;
    sessionId: string;
    booking?: BookingItem;
  }>;
}

export async function confirmCheckout(sessionId: string) {
  const csrfToken = await getCsrfToken();
  const response = await fetch("/api/payments/confirm", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRF-Token": csrfToken,
    },
    body: JSON.stringify({ sessionId }),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  return response.json() as Promise<{ success: boolean; booking: BookingItem }>;
}
