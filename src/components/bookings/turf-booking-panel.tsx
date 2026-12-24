"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import {
  createBooking,
  formatHour,
  getTurfSlots,
  TurfSlot,
} from "@/lib/bookings";

function todayValue() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function TurfBookingPanel({
  turfId,
  pricePerHour,
  initialDate,
}: {
  turfId: string;
  pricePerHour: string;
  initialDate?: string;
}) {
  const router = useRouter();
  const [date, setDate] = useState(initialDate || "");
  const [dateError, setDateError] = useState("");
  const [slots, setSlots] = useState<TurfSlot[]>([]);
  const [loadedDate, setLoadedDate] = useState("");
  const [startHour, setStartHour] = useState<number | null>(null);
  const [endHour, setEndHour] = useState<number | null>(null);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!date) {
      return;
    }

    let cancelled = false;
    getTurfSlots(turfId, date)
      .then((data) => {
        if (cancelled) return;
        setSlots(data.slots);
        setLoadedDate(date);
        setStartHour(null);
        setEndHour(null);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setSlots([]);
        setLoadedDate(date);
        setError(err instanceof Error ? err.message : "Could not load slots");
      });

    return () => {
      cancelled = true;
    };
  }, [date, turfId]);

  const loadingSlots = Boolean(date) && loadedDate !== date;
  const visibleSlots = date && loadedDate === date ? slots : [];

  const selectedHours = useMemo(() => {
    if (startHour === null || endHour === null) return 0;
    return endHour - startHour;
  }, [endHour, startHour]);

  function selectSlot(slot: TurfSlot) {
    if (!slot.available) return;
    setMessage("");
    setError("");

    if (startHour === null || endHour === null || slot.startHour < startHour) {
      setStartHour(slot.startHour);
      setEndHour(slot.endHour);
      return;
    }

    const rangeSlots = visibleSlots.filter(
      (item) => item.startHour >= startHour && item.startHour < slot.endHour
    );
    const canExtend = rangeSlots.every((item) => item.available);
    if (!canExtend) {
      setStartHour(slot.startHour);
      setEndHour(slot.endHour);
      return;
    }

    setEndHour(slot.endHour);
  }

  async function onBook() {
    setDateError("");
    setError("");
    setMessage("");

    if (!date) {
      setDateError("Choose a date for your match.");
      return;
    }
    if (date < todayValue()) {
      setDateError("Choose today or a later date.");
      return;
    }
    if (startHour === null || endHour === null) {
      setError("Choose an available time slot.");
      return;
    }

    const user = await getCurrentUser();
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(`/turfs/${turfId}?date=${date}`)}`);
      return;
    }
    if (user.role !== "PLAYER") {
      setError("Only player accounts can book a turf.");
      return;
    }

    setBooking(true);
    try {
      await createBooking({ turfId, date, startHour, endHour });
      router.push("/dashboard/bookings");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not book this slot");
    } finally {
      setBooking(false);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-secondary p-5">
      <div>
        <h2 className="text-xl font-semibold">Book a slot</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose a date, pick one or more free hours, then hold the slot.
        </p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="booking-date">Date</Label>
        <div className="relative">
          <Input
            id="booking-date"
            type="date"
            value={date}
            onFocus={(event) => {
              event.currentTarget.min = todayValue();
            }}
            onChange={(event) => {
              setDate(event.target.value);
              setDateError("");
              setMessage("");
            }}
            aria-invalid={Boolean(dateError)}
            className={`relative h-11 pr-10 ${date ? "" : "date-empty"}`}
          />
          {!date ? (
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground">
              Select a date
            </span>
          ) : null}
          <CalendarDays className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>
        {dateError ? (
          <p className="text-sm text-destructive" role="alert">
            {dateError}
          </p>
        ) : null}
      </div>
      {loadingSlots ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-label="Loading available slots">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-10" />
          ))}
        </div>
      ) : null}
      {date && !loadingSlots && visibleSlots.length === 0 && !error ? (
        <p className="text-sm text-muted-foreground">No slots are available for this date.</p>
      ) : null}
      {visibleSlots.length > 0 ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {visibleSlots.map((slot) => {
            const selected =
              startHour !== null &&
              endHour !== null &&
              slot.startHour >= startHour &&
              slot.endHour <= endHour;
            const now = new Date();
            const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
            const passed = !slot.available && date === today && slot.startHour <= now.getHours();
            return (
              <button
                key={slot.startHour}
                type="button"
                disabled={!slot.available}
                onClick={() => selectSlot(slot)}
                className={`flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg border px-1.5 py-2 text-xs leading-tight transition-all duration-200 active:scale-95 sm:text-[13px] ${
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : slot.available
                      ? "border-border bg-card hover:border-primary/40"
                      : "border-border bg-card text-muted-foreground opacity-60"
                }`}
              >
                <span className="whitespace-nowrap">
                  {formatHour(slot.startHour)} – {formatHour(slot.endHour)}
                </span>
                {!slot.available ? (
                  <span className="text-[10px] uppercase tracking-wide">
                    {passed ? "Passed" : "Booked"}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
      {selectedHours > 0 ? (
        <p className="text-sm text-muted-foreground">
          {selectedHours} hour{selectedHours > 1 ? "s" : ""} · ৳
          {(Number(pricePerHour) * selectedHours).toString()} total
        </p>
      ) : null}
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="text-sm text-primary" role="status">
          {message}
        </p>
      ) : null}
      <Button type="button" className="h-10" disabled={booking} onClick={onBook}>
        {booking ? "Holding slot..." : "Hold this slot"}
      </Button>
    </div>
  );
}
