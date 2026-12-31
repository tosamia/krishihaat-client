import { Suspense } from "react";
import {
  PaymentResultSkeleton,
  PaymentResultView,
} from "@/components/payment/payment-result-view";

export const metadata = {
  title: "Payment Confirmed",
  description:
    "Your KrishiHaat pre-order payment was validated by our server. Review your harvest receipt, or see if a sold-out batch is marked refund pending.",
};

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PaymentResultSkeleton />}>
      <PaymentResultView mode="success" />
    </Suspense>
  );
}
