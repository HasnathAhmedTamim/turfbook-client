"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getCurrentUser, getDashboardPath } from "@/lib/auth";
import {
  BookingItem,
  bookingStatusLabel,
  approveBooking,
  declineBooking,
  formatHour,
  getOwnerBookings,
} from "@/lib/bookings";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Pagination } from "@/components/ui/pagination";
import { DashboardSkeleton } from "@/components/ui/skeleton";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export function OwnerBookingList() {
  const router = useRouter();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState("");
  const [declineTarget, setDeclineTarget] = useState<BookingItem | null>(null);
  const [page, setPage] = useState(1);
  const [ownerUser, setOwnerUser] = useState<{ id: string; name: string; email: string; role: "OWNER" | "ADMIN" } | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const user = await getCurrentUser();
        if (!user) {
          router.replace("/login?next=/owner/bookings");
          return;
        }
        if (user.role !== "OWNER" && user.role !== "ADMIN") {
          router.replace(getDashboardPath(user.role));
          return;
        }
        setOwnerUser(
          user.role === "OWNER"
            ? { id: user.id, name: user.name, email: user.email, role: "OWNER" }
            : { id: user.id, name: user.name, email: user.email, role: "ADMIN" }
        );
        const data = await getOwnerBookings();
        setBookings(data.bookings);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load booking requests");
      } finally {
        setLoading(false);
      }
    }

    void load();
  }, [router]);

  async function onApprove(id: string) {
    setActingId(id);
    setError("");
    try {
      const data = await approveBooking(id);
      setBookings((current) =>
        current.map((booking) => (booking.id === id ? data.booking : booking))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not approve this booking");
    } finally {
      setActingId("");
    }
  }

  async function onDecline(id: string) {
    const booking = bookings.find((item) => item.id === id);
    setDeclineTarget(booking ?? null);
  }

  async function confirmDecline() {
    if (!declineTarget) return;
    setActingId(declineTarget.id);
    setError("");
    try {
      const data = await declineBooking(declineTarget.id);
      setBookings((current) =>
        current.map((booking) => (booking.id === declineTarget.id ? data.booking : booking))
      );
      setDeclineTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not decline this booking");
    } finally {
      setActingId("");
    }
  }

  if (loading) {
    return (
      <DashboardShell user={{ id: "", name: "Turf owner", email: "", role: "OWNER" }}>
        <DashboardSkeleton />
      </DashboardShell>
    );
  }

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(bookings.length / pageSize));
  const pagedBookings = bookings.slice((page - 1) * pageSize, page * pageSize);

  return (
    <DashboardShell user={ownerUser ?? { id: "", name: "Turf owner", email: "", role: "OWNER" }}>
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Booking requests</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Review player requests for your turfs. Approve after payment, or decline a request.
        </p>
      </div>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
          <p className="font-medium">No booking requests yet</p>
          <p className="mt-2 text-sm text-muted-foreground">
            New player bookings for your turfs will show up here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {pagedBookings.map((booking) => {
            const canApprove =
              booking.status === "PENDING_APPROVAL" || booking.status === "PAID";
            const canDecline =
              booking.status === "PENDING_PAYMENT" ||
              booking.status === "PAID" ||
              booking.status === "PENDING_APPROVAL";

            return (
              <article
                key={booking.id}
                className="rounded-2xl border border-border bg-card p-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold">{booking.turf.name}</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {booking.player.name} · {booking.date} · {formatHour(booking.startHour)} –{" "}
                      {formatHour(booking.endHour)}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      ৳{booking.totalPrice} · {bookingStatusLabel(booking.status)}
                    </p>
                    {booking.status === "PENDING_PAYMENT" ? (
                      <p className="mt-2 text-sm text-muted-foreground">
                        This slot is held until the player pays or the request is declined.
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {canApprove ? (
                      <Button
                        disabled={actingId === booking.id}
                        onClick={() => onApprove(booking.id)}
                      >
                        Approve
                      </Button>
                    ) : null}
                    {canDecline ? (
                      <Button
                        variant="outline"
                        disabled={actingId === booking.id}
                        onClick={() => onDecline(booking.id)}
                      >
                        Decline
                      </Button>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      <ConfirmDialog
        open={Boolean(declineTarget)}
        title={`Decline ${declineTarget?.turf.name ?? "this request"}?`}
        description="The booking will be cancelled and the held slot will become available."
        confirmLabel="Decline request"
        destructive
        loading={Boolean(declineTarget && actingId === declineTarget.id)}
        onConfirm={confirmDecline}
        onClose={() => setDeclineTarget(null)}
      />
    </div>
    </DashboardShell>
  );
}
