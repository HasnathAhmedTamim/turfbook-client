import { Suspense } from "react";
import { PaymentSuccess } from "@/components/bookings/payment-success";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function PaymentSuccessPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <Suspense
          fallback={<p className="text-sm text-muted-foreground">Verifying your payment...</p>}
        >
          <PaymentSuccess />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
