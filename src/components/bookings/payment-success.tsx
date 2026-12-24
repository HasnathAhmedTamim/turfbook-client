"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getCurrentUser, getDashboardPath } from "@/lib/auth";
import { BookingItem, bookingStatusLabel, confirmCheckout, formatHour } from "@/lib/bookings";

export function PaymentSuccess() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [booking, setBooking] = useState<BookingItem | null>(null);
  const [error, setError] = useState(sessionId ? "" : "Payment session is missing.");
  const [loading, setLoading] = useState(Boolean(sessionId));

  useEffect(() => {
    async function confirm() {
      if (!sessionId) {
        return;
      }

      try {
        const user = await getCurrentUser();
        if (!user) {
          router.replace(
            `/login?next=${encodeURIComponent(`/dashboard/bookings/success?session_id=${sessionId}`)}`
          );
          return;
        }
        if (user.role !== "PLAYER") {
          router.replace(getDashboardPath(user.role));
          return;
        }
        const data = await confirmCheckout(sessionId);
        setBooking(data.booking);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not verify this payment");
      } finally {
        setLoading(false);
      }
    }

    void confirm();
  }, [router, sessionId]);

  if (loading) {
    return <p className="text-sm text-muted-foreground">Verifying your payment...</p>;
  }

  if (error) {
    return (
      <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
        <h1 className="text-3xl font-semibold">Payment could not be confirmed</h1>
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
        <Link href="/dashboard/bookings">
          <Button variant="outline">Back to bookings</Button>
        </Link>
      </div>
    );
  }

  if (!booking) {
    return null;
  }

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
      <h1 className="text-3xl font-semibold">Payment successful</h1>
      <p className="text-sm text-muted-foreground">
        Your payment was verified. The owner can now approve this booking.
      </p>
      <div>
        <p className="font-medium">{booking.turf.name}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {booking.date} · {formatHour(booking.startHour)} – {formatHour(booking.endHour)}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          ৳{booking.totalPrice} · {bookingStatusLabel(booking.status)}
        </p>
      </div>
      <Link href="/dashboard/bookings">
        <Button>View my bookings</Button>
      </Link>
    </div>
  );
}
