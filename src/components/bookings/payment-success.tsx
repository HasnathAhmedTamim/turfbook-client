"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CalendarDays, CheckCircle2, Loader2, MapPin, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BookingStatusBadge } from "@/components/ui/status-badge";
import { BookingItem, confirmCheckout, formatHour } from "@/lib/bookings";

export function PaymentSuccess() {
  const sessionId = useSearchParams().get("session_id");
  const [booking, setBooking] = useState<BookingItem | null>(null);
  const [error, setError] = useState(sessionId ? "" : "Payment session is missing.");
  const [loading, setLoading] = useState(Boolean(sessionId));

  useEffect(() => {
    if (!sessionId) return;
    confirmCheckout(sessionId)
      .then((data) => setBooking(data.booking))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Could not verify this payment")
      )
      .finally(() => setLoading(false));
  }, [sessionId]);

  if (loading) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-2xl border border-border bg-card p-10 text-center">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="font-medium">Verifying your payment...</p>
        <p className="text-sm text-muted-foreground">Please do not close this page.</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-md space-y-4 rounded-2xl border border-border bg-card p-8 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <XCircle className="size-7" />
        </span>
        <h1 className="text-2xl font-semibold">Payment could not be confirmed</h1>
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
        <Link href="/dashboard/bookings">
          <Button variant="outline">Back to my bookings</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-5 rounded-2xl border border-border bg-card p-8 text-center animate-in fade-in zoom-in-95 duration-500">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
        <CheckCircle2 className="size-7" />
      </span>
      <div>
        <h1 className="text-2xl font-semibold">Payment successful</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Your payment was verified. The owner can now approve this booking.
        </p>
      </div>
      <dl className="space-y-2 rounded-xl bg-secondary p-4 text-left text-sm">
        <div className="flex items-center gap-2">
          <MapPin className="size-4 text-primary" />
          <dd className="font-medium">{booking.turf.name}</dd>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <CalendarDays className="size-4 text-primary" />
          <dd>
            {booking.date} · {formatHour(booking.startHour)} – {formatHour(booking.endHour)}
          </dd>
        </div>
        <div className="flex items-center justify-between pt-1">
          <span className="font-semibold">৳{booking.totalPrice}</span>
          <BookingStatusBadge status={booking.status} />
        </div>
      </dl>
      <Link href="/dashboard/bookings" className="block">
        <Button className="w-full">View my bookings</Button>
      </Link>
    </div>
  );
}
