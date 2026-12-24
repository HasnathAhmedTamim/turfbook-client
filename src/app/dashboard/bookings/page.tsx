import { Suspense } from "react";
import { PlayerBookingList } from "@/components/bookings/player-booking-list";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function PlayerBookingsPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
        <Suspense
          fallback={<p className="text-sm text-muted-foreground">Loading your bookings...</p>}
        >
          <PlayerBookingList />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
