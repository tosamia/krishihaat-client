import { Suspense } from "react";
import {
  PaymentResultSkeleton,
  PaymentResultView,
} from "@/components/payment/payment-result-view";

export const metadata = {
  title: "Payment Failed",
  description:
    "Your SSLCommerz payment did not complete. Nothing was charged and no stock was reserved — return to the harvest batch to try again.",
};

export default function PaymentFailPage() {
  return (
    <Suspense fallback={<PaymentResultSkeleton />}>
      <PaymentResultView mode="fail" />
    </Suspense>
  );
}
