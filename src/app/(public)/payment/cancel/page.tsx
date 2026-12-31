import { Suspense } from "react";
import {
  PaymentResultSkeleton,
  PaymentResultView,
} from "@/components/payment/payment-result-view";

export const metadata = {
  title: "Checkout Cancelled",
  description:
    "You left the SSLCommerz checkout before paying. Nothing was charged and no stock was reserved — your harvest pre-order can be started again anytime.",
};

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={<PaymentResultSkeleton />}>
      <PaymentResultView mode="cancel" />
    </Suspense>
  );
}
