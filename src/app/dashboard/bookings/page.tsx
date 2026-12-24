import { Suspense } from "react";
import { PlayerBookingList } from "@/components/bookings/player-booking-list";

export default function PlayerBookingsPage() {
  return (
    <Suspense
      fallback={<div className="min-h-screen animate-pulse bg-card/20" />}
    >
      <PlayerBookingList />
    </Suspense>
  );
}
