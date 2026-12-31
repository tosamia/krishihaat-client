"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { Wallet } from "lucide-react";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/dashboard/states";
import { RecordStatusBadge } from "@/components/dashboard/status-badge";
import { MobileList, TableWrap, Td, Th } from "@/components/dashboard/table-shell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/providers/auth-provider";
import { fallbackCropImage } from "@/lib/crop-images";
import { getMyPayments } from "@/lib/api/dashboard";
import { formatBdt, formatDateTime } from "@/lib/format";
import { useResource } from "@/hooks/use-resource";
import type { PaymentRecord } from "@/types/dashboard";
import { cn } from "@/lib/utils";

const PAYMENT_FILTERS = [
  { value: "", label: "All" },
  { value: "VALID", label: "Valid" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
] as const;

function PaymentThumb({ cropName }: { cropName: string }) {
  return (
    <div className="relative size-10 shrink-0 overflow-hidden rounded-xl border border-brand-line bg-brand-cream-deep">
      <Image
        src={fallbackCropImage(cropName)}
        alt={`${cropName} crop`}
        fill
        unoptimized
        sizes="40px"
        className="object-cover"
      />
    </div>
  );
}

function methodLabel(payment: PaymentRecord): string {
  return payment.cardType.trim() || "—";
}

export default function UserPaymentsPage() {
  const { token } = useAuth();
  const [status, setStatus] = useState("");

  const loadPayments = useCallback(
    (signal: AbortSignal) => getMyPayments(token ?? "", status ? { status } : {}, signal),
    [token, status],
  );
  const { data, error, loading, reload } = useResource(
    token ? `buyer-payments:${status || "all"}` : null,
    loadPayments,
  );

  const activeFilter = PAYMENT_FILTERS.find((filter) => filter.value === status);
  const payments = data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow">Payment History</span>
        <h1 className="mt-1.5 font-display text-3xl font-semibold text-brand-forest sm:text-4xl">
          Payments &amp; receipts
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-muted">
          Transaction records from your pre-orders, including valid, failed and cancelled attempts.
          New records appear here after SSLCommerz checkout is completed.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter payments by status">
        {PAYMENT_FILTERS.map((filter) => {
          const isActive = status === filter.value;
          return (
            <button
              key={filter.value || "all"}
              type="button"
              data-testid={`payment-filter-${filter.value || "all"}`}
              aria-pressed={isActive}
              onClick={() => setStatus(filter.value)}
              className={cn(
                "inline-flex h-9 cursor-pointer items-center rounded-full border px-4 text-xs font-semibold transition-colors",
                isActive
                  ? "border-brand-forest bg-brand-forest text-brand-cream shadow-soft"
                  : "border-brand-line-strong bg-white text-brand-forest hover:border-brand-leaf/50 hover:bg-brand-leaf-soft/60",
              )}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {!loading && !error && data && (
        <p className="text-xs font-semibold tracking-wide text-brand-muted" data-testid="payments-count">
          {payments.length} {payments.length === 1 ? "payment record" : "payment records"}
          {status ? ` marked ${activeFilter?.label ?? status}` : " in total"}
        </p>
      )}

      {error && <ErrorState message={error} onRetry={reload} />}

      {loading && <TableSkeleton rows={4} />}

      {!loading && !error && payments.length === 0 && (
        <EmptyState
          icon={Wallet}
          title={status ? `No ${(activeFilter?.label ?? status).toLowerCase()} payments` : "No payment records yet"}
          description={
            status
              ? "None of your payment records currently have this status. Try clearing the filter."
              : "Once online checkout is available and you complete a payment for a pre-order, its transaction record will appear here."
          }
          action={
            status ? (
              <Button type="button" variant="outline" className="rounded-full" onClick={() => setStatus("")}>
                Clear filter
              </Button>
            ) : undefined
          }
        />
      )}

      {!loading && !error && payments.length > 0 && (
        <>
          <TableWrap label="Payment history" minWidth="min-w-[64rem]">
            <thead>
              <tr>
                <Th>Batch / Crop</Th>
                <Th className="text-right">Amount</Th>
                <Th>Transaction ID</Th>
                <Th>Method</Th>
                <Th>Status</Th>
                <Th>Date</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-line">
              {payments.map((payment) => (
                <tr key={payment.id} className="transition-colors hover:bg-brand-cream/60">
                  <Td>
                    <div className="flex items-center gap-3">
                      <PaymentThumb cropName={payment.cropName} />
                      <div>
                        <p className="font-semibold text-brand-forest">{payment.cropName}</p>
                        <p className="mt-0.5 font-mono text-[0.68rem] text-brand-muted">
                          {payment.currency} · {payment.tranId}
                        </p>
                      </div>
                    </div>
                  </Td>
                  <Td className="text-right font-semibold whitespace-nowrap">{formatBdt(payment.amount)}</Td>
                  <Td className="font-mono text-xs whitespace-nowrap">{payment.tranId}</Td>
                  <Td className="whitespace-nowrap">{methodLabel(payment)}</Td>
                  <Td>
                    <RecordStatusBadge status={payment.status} />
                  </Td>
                  <Td className="text-xs whitespace-nowrap text-brand-muted">{formatDateTime(payment.createdAt)}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>

          <MobileList>
            {payments.map((payment) => (
              <article
                key={payment.id}
                data-testid="payment-card"
                className="rounded-[1.5rem] border border-brand-line bg-white p-4 shadow-soft"
              >
                <div className="flex items-start gap-3">
                  <PaymentThumb cropName={payment.cropName} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-brand-forest">{payment.cropName}</p>
                    <p className="mt-0.5 text-xs text-brand-muted">{formatDateTime(payment.createdAt)}</p>
                  </div>
                  <p className="font-semibold whitespace-nowrap text-brand-forest">{formatBdt(payment.amount)}</p>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <RecordStatusBadge status={payment.status} />
                  <span className="text-xs text-brand-muted">Method: {methodLabel(payment)}</span>
                </div>
                <p className="mt-3 border-t border-brand-line pt-3 font-mono text-xs break-all text-brand-muted">
                  {payment.tranId}
                </p>
              </article>
            ))}
          </MobileList>
        </>
      )}
    </div>
  );
}
