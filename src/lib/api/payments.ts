import { apiFetch } from "@/lib/api/client";
import type { PaymentInitResult, PaymentResultData } from "@/types/api";

/**
 * POST /api/payments/init — starts (or restarts) an SSLCommerz sandbox session
 * for the buyer's own pending/unpaid order and returns the hosted checkout URL.
 */
export async function initPayment(orderId: string, token: string): Promise<PaymentInitResult> {
  const response = await apiFetch<PaymentInitResult>("/payments/init", {
    method: "POST",
    json: { orderId },
    token,
  });
  return response.data;
}

/** GET /api/payments/order/:tranId — authoritative order + VALID payment (buyer-owned). */
export async function getPaymentResult(
  tranId: string,
  token: string,
  signal?: AbortSignal,
): Promise<PaymentResultData> {
  const response = await apiFetch<PaymentResultData>(
    `/payments/order/${encodeURIComponent(tranId)}`,
    { token, signal },
  );
  return response.data;
}
