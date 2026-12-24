import { Suspense } from "react";
import { PaymentSuccess } from "@/components/bookings/payment-success";

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Verifying your payment...</p>}>
      <PaymentSuccess />
    </Suspense>
  );
}
