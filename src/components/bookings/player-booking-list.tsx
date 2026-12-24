"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CalendarX2, CreditCard, Loader2, MapPin, Search, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Actions, Table, TableSkeleton, Td, Th, THead, Tr } from "@/components/ui/data-table";
import { IconButton } from "@/components/ui/icon-button";
import { EmptyState, ErrorNote, InfoNote, PageHeader } from "@/components/ui/page-kit";
import { Pagination } from "@/components/ui/pagination";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/ui/status-badge";
import {
  BookingItem,
  cancelBooking,
  formatHour,
  getMyBookings,
  startCheckout,
} from "@/lib/bookings";

const PAGE_SIZE = 8;

export function PlayerBookingList() {
  const paymentCancelled = useSearchParams().get("payment") === "cancelled";
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState("");
  const [payingId, setPayingId] = useState("");
  const [cancelTarget, setCancelTarget] = useState<BookingItem | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    getMyBookings()
      .then((data) => setBookings(data.bookings))
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load your bookings"))
      .finally(() => setLoading(false));
  }, []);

  async function confirmCancel() {
    if (!cancelTarget) return;
    setCancellingId(cancelTarget.id);
    setError("");
    try {
      const data = await cancelBooking(cancelTarget.id);
      setBookings((current) => current.map((b) => (b.id === cancelTarget.id ? data.booking : b)));
      setCancelTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not cancel this booking");
      setCancelTarget(null);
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
        setBookings((current) => current.map((b) => (b.id === id ? data.booking! : b)));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start payment");
    } finally {
      setPayingId("");
    }
  }

  const totalPages = Math.max(1, Math.ceil(bookings.length / PAGE_SIZE));
  const paged = bookings.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <PageHeader
        title="My bookings"
        description="Pay for held slots, track approval and cancel if your plan changes."
        actions={
          <Link href="/turfs">
            <Button>
              <Search /> Find a turf
            </Button>
          </Link>
        }
      />

      {paymentCancelled ? (
        <InfoNote>Payment was cancelled. Your slot is still held, so you can pay again.</InfoNote>
      ) : null}
      <ErrorNote message={error} />

      {loading ? (
        <TableSkeleton />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title="You have no bookings yet"
          description="Find a turf and hold a free hour to get started."
          action={
            <Link href="/turfs">
              <Button>Browse turfs</Button>
            </Link>
          }
        />
      ) : (
        <>
          <Table minWidth={900}>
            <THead>
              <Th>Turf</Th>
              <Th hide="md">Date &amp; time</Th>
              <Th hide="md">Amount</Th>
              <Th>Booking</Th>
              <Th hide="xl">Payment</Th>
              <Th align="right">Actions</Th>
            </THead>
            <tbody>
              {paged.map((booking) => {
                const canPay =
                  booking.status === "PENDING_PAYMENT" || booking.status === "PAYMENT_FAILED";
                const canCancel =
                  booking.status !== "CANCELLED" && booking.status !== "COMPLETED";
                return (
                  <Tr key={booking.id}>
                    <Td className="max-w-[9rem] sm:max-w-none">
                      <p className="font-medium">{booking.turf.name}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="size-3 shrink-0" />
                        {booking.turf.location}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground md:hidden">
                        {booking.date} · {formatHour(booking.startHour)} – {formatHour(booking.endHour)}
                        <span className="font-semibold text-foreground"> · ৳{booking.totalPrice}</span>
                      </p>
                    </Td>
                    <Td hide="md">
                      <p className="whitespace-nowrap">{booking.date}</p>
                      <p className="whitespace-nowrap text-xs text-muted-foreground">
                        {formatHour(booking.startHour)} – {formatHour(booking.endHour)}
                      </p>
                    </Td>
                    <Td hide="md" className="font-semibold tabular-nums">৳{booking.totalPrice}</Td>
                    <Td>
                      <div className="flex flex-col items-start gap-1.5">
                        <BookingStatusBadge status={booking.status} compact />
                        <span className="xl:hidden">
                          <PaymentStatusBadge status={booking.payment?.status} compact />
                        </span>
                      </div>
                    </Td>
                    <Td hide="xl">
                      <PaymentStatusBadge status={booking.payment?.status} />
                    </Td>
                    <Td align="right">
                      <Actions>
                        {canPay ? (
                          <IconButton
                            icon={payingId === booking.id ? Loader2 : CreditCard}
                            label={booking.status === "PAYMENT_FAILED" ? "Retry payment" : "Pay now"}
                            variant="default"
                            disabled={payingId === booking.id}
                            className={payingId === booking.id ? "[&_svg]:animate-spin" : ""}
                            onClick={() => onPay(booking.id)}
                          />
                        ) : null}
                        {canCancel ? (
                          <IconButton
                            icon={XCircle}
                            label="Cancel booking"
                            variant="destructive"
                            disabled={cancellingId === booking.id}
                            onClick={() => setCancelTarget(booking)}
                          />
                        ) : null}
                      </Actions>
                    </Td>
                  </Tr>
                );
              })}
            </tbody>
          </Table>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title={`Cancel ${cancelTarget?.turf.name ?? "this booking"}?`}
        description="The held slot may become available to another player after cancellation."
        confirmLabel="Cancel booking"
        destructive
        loading={Boolean(cancelTarget && cancellingId === cancelTarget.id)}
        onConfirm={confirmCancel}
        onClose={() => setCancelTarget(null)}
      />
    </>
  );
}
