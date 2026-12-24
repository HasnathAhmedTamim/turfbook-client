"use client";

import { useState } from "react";
import { CalendarCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TurfBookingPanel } from "@/components/bookings/turf-booking-panel";

export function TurfBookingModal({
  turfId,
  pricePerHour,
  initialDate,
}: {
  turfId: string;
  pricePerHour: string;
  initialDate?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button type="button" className="h-11 w-full sm:w-auto" onClick={() => setOpen(true)}>
        <CalendarCheck className="size-4" />
        Choose date & time
      </Button>

      {open ? (
        <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:px-4">
          <button
            type="button"
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            aria-label="Close booking dialog"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-modal-title"
            className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-border bg-background p-4 shadow-2xl sm:max-w-xl sm:rounded-2xl sm:p-5"
          >
            <button
              type="button"
              className="absolute right-4 top-4 z-10 flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground"
              aria-label="Close"
              onClick={() => setOpen(false)}
            >
              <X className="size-4" />
            </button>
            <h2 id="booking-modal-title" className="sr-only">
              Choose a booking slot
            </h2>
            <TurfBookingPanel
              turfId={turfId}
              pricePerHour={pricePerHour}
              initialDate={initialDate}
            />
          </div>
        </div>
      ) : null}
    </>
  );
}
