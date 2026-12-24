import { OwnerBookingList } from "@/components/bookings/owner-booking-list";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function OwnerBookingsPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
        <OwnerBookingList />
      </main>
      <Footer />
    </>
  );
}
