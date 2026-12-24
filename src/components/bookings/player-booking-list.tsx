"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getCurrentUser, getDashboardPath } from "@/lib/auth";
import {
  BookingItem,
  bookingStatusLabel,
  cancelBooking,
  formatHour,
  getMyBookings,
  paymentStatusLabel,
  startCheckout,
} from "@/lib/bookings";

export function PlayerBookingList() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paymentCancelled = searchParams.get("payment") === "cancelled";
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState("");
  const [payingId, setPayingId] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const user = await getCurrentUser();
        if (!user) {
          router.replace("/login?next=/dashboard/bookings");
          return;
        }
        if (user.role !== "PLAYER") {
          router.replace(getDashboardPath(user.role));
          return;
        }
        const data = await getMyBookings();
        setBookings(data.bookings);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load your bookings");
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [router]);

  async function onCancel(id: string) {
    const confirmed = window.confirm("Cancel this booking?");
    if (!confirmed) return;

    setCancellingId(id);
    setError("");
    try {
      const data = await cancelBooking(id);
      setBookings((current) =>
        current.map((booking) => (booking.id === id ? data.booking : booking))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not cancel this booking");
    } finally {
      setCancellingId("");
    }
  }

  async function onPay(id: string) {
    setPayingId(id);
    setError("");
    try {
      const data = await startCheckout(id);
      if (data.url) {
        window.location.assign(data.url);
        return;
      }
      if (data.booking) {
        setBookings((current) =>
          current.map((booking) => (booking.id === id ? data.booking! : booking))
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start payment");
    } finally {
      setPayingId("");
    }
  }

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading your bookings...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">My bookings</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Review held slots, pay for a booking, and cancel if your plan changes.
        </p>
      </div>
      {paymentCancelled ? (
        <p className="text-sm text-muted-foreground" role="status">
          Payment was cancelled. Your slot is still held, and you can pay again.
        </p>
      ) : null}
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
          <p className="font-medium">You have no bookings yet</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Find a turf and hold a free hour to get started.
          </p>
          <div className="mt-4">
            <Link href="/turfs">
              <Button>Browse turfs</Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const canPay =
              booking.status === "PENDING_PAYMENT" || booking.status === "PAYMENT_FAILED";
            const canCancel =
              booking.status !== "CANCELLED" && booking.status !== "COMPLETED";

            return (
              <article
                key={booking.id}
                className="rounded-2xl border border-border bg-card p-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold">{booking.turf.name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {booking.turf.location} · {booking.date} · {formatHour(booking.startHour)} –{" "}
                      {formatHour(booking.endHour)}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      ৳{booking.totalPrice} · {bookingStatusLabel(booking.status)}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {paymentStatusLabel(booking.payment?.status)}
                    </p>
                    {booking.status === "PAYMENT_FAILED" ? (
                      <p className="mt-2 text-sm text-destructive">
                        Payment failed. You can try again if the slot is still free.
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {canPay ? (
                      <Button
                        disabled={payingId === booking.id}
                        onClick={() => onPay(booking.id)}
                      >
                        {payingId === booking.id ? "Starting payment..." : "Pay now"}
                      </Button>
                    ) : null}
                    {canCancel ? (
                      <Button
                        variant="outline"
                        disabled={cancellingId === booking.id}
                        onClick={() => onCancel(booking.id)}
                      >
                        {cancellingId === booking.id ? "Cancelling..." : "Cancel"}
                      </Button>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
