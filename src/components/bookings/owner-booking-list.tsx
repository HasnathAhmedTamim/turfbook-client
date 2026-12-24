"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarX2, Check, MapPin, X } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Actions, Table, TableSkeleton, Td, Th, THead, Tr } from "@/components/ui/data-table";
import { IconButton } from "@/components/ui/icon-button";
import { EmptyState, ErrorNote, PageHeader } from "@/components/ui/page-kit";
import { Pagination } from "@/components/ui/pagination";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/ui/status-badge";
import {
  approveBooking,
  BookingItem,
  declineBooking,
  formatHour,
  getOwnerBookings,
} from "@/lib/bookings";

const PAGE_SIZE = 8;

type Filter = "ALL" | "ACTION" | "APPROVED" | "CANCELLED";

const filters: Array<{ id: Filter; label: string }> = [
  { id: "ALL", label: "All" },
  { id: "ACTION", label: "Needs action" },
  { id: "APPROVED", label: "Approved" },
  { id: "CANCELLED", label: "Cancelled" },
];

function matches(filter: Filter, booking: BookingItem) {
  if (filter === "ACTION") return booking.status === "PAID" || booking.status === "PENDING_APPROVAL";
  if (filter === "APPROVED") return booking.status === "APPROVED" || booking.status === "COMPLETED";
  if (filter === "CANCELLED") return booking.status === "CANCELLED";
  return true;
}

/** Owners see requests for their turfs; admins see every booking (scope="admin"). */
export function OwnerBookingList({ scope = "owner" }: { scope?: "owner" | "admin" }) {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState("");
  const [declineTarget, setDeclineTarget] = useState<BookingItem | null>(null);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [page, setPage] = useState(1);

  useEffect(() => {
    getOwnerBookings()
      .then((data) => setBookings(data.bookings))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Could not load booking requests")
      )
      .finally(() => setLoading(false));
  }, []);

  const visible = useMemo(() => bookings.filter((b) => matches(filter, b)), [bookings, filter]);
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const paged = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const needsAction = bookings.filter((b) => matches("ACTION", b)).length;

  async function onApprove(id: string) {
    setActingId(id);
    setError("");
    try {
      const data = await approveBooking(id);
      setBookings((current) => current.map((b) => (b.id === id ? data.booking : b)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not approve this booking");
    } finally {
      setActingId("");
    }
  }

  async function confirmDecline() {
    if (!declineTarget) return;
    setActingId(declineTarget.id);
    setError("");
    try {
      const data = await declineBooking(declineTarget.id);
      setBookings((current) => current.map((b) => (b.id === declineTarget.id ? data.booking : b)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not decline this booking");
    } finally {
      setActingId("");
      setDeclineTarget(null);
    }
  }

  return (
    <>
      <PageHeader
        title={scope === "admin" ? "All bookings" : "Booking requests"}
        description={
          scope === "admin"
            ? "Every booking on the platform. You can approve or decline any request."
            : "Approve paid requests for your turfs, or decline a request to free the slot."
        }
      />
      <ErrorNote message={error} />

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter bookings">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={filter === item.id}
            onClick={() => {
              setFilter(item.id);
              setPage(1);
            }}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              filter === item.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
            {item.id === "ACTION" && needsAction > 0 ? (
              <span className="ml-1.5 rounded-full bg-background/20 px-1.5">{needsAction}</span>
            ) : null}
          </button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title={bookings.length === 0 ? "No booking requests yet" : "Nothing in this filter"}
          description={
            bookings.length === 0
              ? "New player bookings will show up here."
              : "Try a different filter to see other bookings."
          }
        />
      ) : (
        <>
          <Table minWidth={980}>
            <THead>
              <Th>Turf</Th>
              <Th>Player</Th>
              <Th>Date &amp; time</Th>
              <Th>Amount</Th>
              <Th>Booking</Th>
              <Th>Payment</Th>
              <Th align="right">Actions</Th>
            </THead>
            <tbody>
              {paged.map((booking) => {
                const canApprove =
                  booking.status === "PENDING_APPROVAL" || booking.status === "PAID";
                const canDecline =
                  booking.status === "PENDING_PAYMENT" ||
                  booking.status === "PAID" ||
                  booking.status === "PENDING_APPROVAL";
                return (
                  <Tr key={booking.id}>
                    <Td>
                      <p className="font-medium">{booking.turf.name}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="size-3" />
                        {booking.turf.location}
                      </p>
                    </Td>
                    <Td>
                      <p>{booking.player.name}</p>
                      <p className="text-xs text-muted-foreground">{booking.player.email}</p>
                    </Td>
                    <Td>
                      <p className="whitespace-nowrap">{booking.date}</p>
                      <p className="whitespace-nowrap text-xs text-muted-foreground">
                        {formatHour(booking.startHour)} – {formatHour(booking.endHour)}
                      </p>
                    </Td>
                    <Td className="font-semibold tabular-nums">৳{booking.totalPrice}</Td>
                    <Td>
                      <BookingStatusBadge status={booking.status} />
                    </Td>
                    <Td>
                      <PaymentStatusBadge status={booking.payment?.status} />
                    </Td>
                    <Td align="right">
                      <Actions>
                        {canApprove ? (
                          <IconButton
                            icon={Check}
                            label="Approve booking"
                            variant="default"
                            disabled={actingId === booking.id}
                            onClick={() => onApprove(booking.id)}
                          />
                        ) : null}
                        {canDecline ? (
                          <IconButton
                            icon={X}
                            label="Decline booking"
                            variant="destructive"
                            disabled={actingId === booking.id}
                            onClick={() => setDeclineTarget(booking)}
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
        open={Boolean(declineTarget)}
        title={`Decline ${declineTarget?.turf.name ?? "this request"}?`}
        description="The booking will be cancelled and the held slot will become available."
        confirmLabel="Decline request"
        destructive
        loading={Boolean(declineTarget && actingId === declineTarget.id)}
        onConfirm={confirmDecline}
        onClose={() => setDeclineTarget(null)}
      />
    </>
  );
}
