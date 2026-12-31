"use client";

import { useCallback, useState } from "react";
import { Receipt, Search, Wallet } from "lucide-react";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/dashboard/states";
import { RecordStatusBadge } from "@/components/dashboard/status-badge";
import { MobileList, TableWrap, Td, Th } from "@/components/dashboard/table-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useResource } from "@/hooks/use-resource";
import { getAdminPayments } from "@/lib/api/dashboard";
import { formatBdt, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

const PAYMENT_FILTERS = [
  { value: "", label: "All" },
  { value: "VALID", label: "Valid" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
] as const;

function methodLabel(cardType: string): string {
  return cardType.trim() || "—";
}

export default function AdminTransactionsPage() {
  const { token } = useAuth();
  const [status, setStatus] = useState("");
  const [tranInput, setTranInput] = useState("");
  const [tranId, setTranId] = useState("");

  const loadPayments = useCallback(
    (signal: AbortSignal) =>
      getAdminPayments(
        token ?? "",
        { ...(status ? { status } : {}), ...(tranId ? { tranId } : {}) },
        signal,
      ),
    [token, status, tranId],
  );
  const { data, error, loading, reload } = useResource(
    token ? `admin-payments:${status || "all"}:${tranId || "none"}` : null,
    loadPayments,
  );

  if (!token) return null;

  const payments = data?.payments ?? [];
  const hasFilters = status !== "" || tranId !== "";
  const activeFilter = PAYMENT_FILTERS.find((filter) => filter.value === status);

  const clearFilters = () => {
    setStatus("");
    setTranInput("");
    setTranId("");
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow">Transactions</span>
        <h1 className="mt-1.5 font-display text-3xl font-semibold text-brand-forest sm:text-4xl">
          Payment transactions
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-muted">
          Every transaction record in the payments collection — valid, failed and cancelled attempts.
          Revenue includes VALID records. DEMO transactions are simulated and involve no charge.
        </p>
      </div>

      {data && (
        <div className="grid gap-4 sm:grid-cols-2">
          <section
            data-testid="admin-total-valid-revenue"
            className="relative overflow-hidden rounded-[1.5rem] border border-brand-leaf/25 bg-brand-forest p-5 text-brand-paper shadow-soft sm:p-6"
          >
            <div aria-hidden className="field-dots absolute inset-0 opacity-20" />
            <div className="relative flex items-start justify-between gap-4">
              <div>
                <p className="text-[0.68rem] font-semibold tracking-[0.14em] text-brand-gold uppercase">
                  Total valid revenue (all records)
                </p>
                <p className="mt-2 font-display text-3xl font-semibold text-brand-paper sm:text-4xl">
                  {formatBdt(data.totalValidRevenue)}
                </p>
                <p className="mt-1.5 text-xs text-brand-paper/70">
                  Sum of every payment record with status VALID, independent of the filters below.
                </p>
              </div>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-gold text-brand-forest">
                <Wallet className="size-5" aria-hidden />
              </span>
            </div>
          </section>
          <section className="rounded-[1.5rem] border border-brand-line bg-white p-5 shadow-soft sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[0.68rem] font-semibold tracking-[0.14em] text-brand-muted uppercase">
                  Records in this view
                </p>
                <p className="mt-2 font-display text-3xl font-semibold text-brand-forest sm:text-4xl">
                  {data.total.toLocaleString("en-US")}
                </p>
                <p className="mt-1.5 text-xs text-brand-muted">
                  {hasFilters ? "Matching the current status and transaction filters." : "All payment records across KrishiHaat."}
                </p>
              </div>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-leaf-soft text-brand-forest">
                <Receipt className="size-5" aria-hidden />
              </span>
            </div>
          </section>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter transactions by status">
        {PAYMENT_FILTERS.map((filter) => {
          const isActive = status === filter.value;
          return (
            <button
              key={filter.value || "all"}
              type="button"
              data-testid={`admin-payment-filter-${filter.value || "all"}`}
              aria-pressed={isActive}
              onClick={() => setStatus(filter.value)}
              className={cn(
                "inline-flex h-9 cursor-pointer items-center rounded-full border px-4 text-xs font-semibold transition-colors",
                isActive
                  ? "border-brand-forest bg-brand-forest text-brand-paper shadow-soft"
                  : "border-brand-line-strong bg-white text-brand-forest hover:border-brand-leaf/50 hover:bg-brand-leaf-soft/60",
              )}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 rounded-[1.5rem] border border-brand-line bg-white p-4 shadow-soft sm:flex-row sm:items-center">
        <form
          className="flex flex-1 gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            setTranId(tranInput.trim());
          }}
        >
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-brand-muted"
              aria-hidden
            />
            <Input
              id="admin-tran-search"
              value={tranInput}
              onChange={(event) => setTranInput(event.target.value)}
              placeholder="Search by transaction ID (e.g. KH-...)"
              className="pl-10"
              aria-label="Search transactions by transaction ID"
            />
          </div>
          <Button type="submit" variant="outline" className="rounded-xl">
            Search
          </Button>
        </form>
        {hasFilters && (
          <Button type="button" variant="ghost" className="rounded-full" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
      </div>

      {!loading && !error && data && (
        <p className="text-xs font-semibold tracking-wide text-brand-muted" data-testid="admin-payments-count">
          {payments.length} {payments.length === 1 ? "record" : "records"}
          {status ? ` marked ${activeFilter?.label ?? status}` : ""}
          {tranId ? ` matching “${tranId}”` : ""}
        </p>
      )}

      {error && <ErrorState message={error} onRetry={reload} />}

      {loading && <TableSkeleton rows={5} />}

      {!loading && !error && payments.length === 0 && (
        <EmptyState
          icon={Receipt}
          title={hasFilters ? "No transactions match these filters" : "No payment records yet"}
          description={
            hasFilters
              ? "Try another status or transaction ID, or clear the filters to see every record."
              : "Transaction records appear here after SSLCommerz checkout is completed. Failed and cancelled attempts are kept for the audit trail too."
          }
          action={
            hasFilters ? (
              <Button type="button" variant="outline" className="rounded-full" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      )}

      {!loading && !error && payments.length > 0 && (
        <>
          <TableWrap label="All payment transactions" minWidth="min-w-[82rem]">
            <thead>
              <tr>
                <Th>Transaction ID</Th>
                <Th>Buyer</Th>
                <Th>Operator</Th>
                <Th>Crop</Th>
                <Th className="text-right">Amount</Th>
                <Th>Method</Th>
                <Th>Status</Th>
                <Th>Date</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-line">
              {payments.map((payment) => (
                <tr
                  key={payment.id}
                  data-testid="admin-payment-row"
                  className="transition-colors hover:bg-brand-cream/60"
                >
                  <Td className="font-mono text-xs font-semibold whitespace-nowrap">{payment.tranId}</Td>
                  <Td className="max-w-[14rem] truncate text-sm">{payment.buyerEmail}</Td>
                  <Td className="max-w-[14rem] truncate text-sm">{payment.operatorEmail}</Td>
                  <Td className="font-semibold whitespace-nowrap">{payment.cropName}</Td>
                  <Td className="text-right font-semibold whitespace-nowrap">{formatBdt(payment.amount)}</Td>
                  <Td className="whitespace-nowrap">{methodLabel(payment.cardType)}</Td>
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
                data-testid="admin-payment-card"
                className="rounded-[1.5rem] border border-brand-line bg-white p-4 shadow-soft"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-brand-forest">{payment.cropName}</p>
                    <p className="mt-0.5 text-xs text-brand-muted">{formatDateTime(payment.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold whitespace-nowrap text-brand-forest">{formatBdt(payment.amount)}</p>
                    <div className="mt-1.5">
                      <RecordStatusBadge status={payment.status} />
                    </div>
                  </div>
                </div>
                <dl className="mt-4 grid gap-2 border-t border-brand-line pt-3 text-xs">
                  <div className="flex items-start justify-between gap-3">
                    <dt className="font-semibold tracking-wide text-brand-muted uppercase">Transaction</dt>
                    <dd className="font-mono break-all text-brand-forest">{payment.tranId}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="font-semibold tracking-wide text-brand-muted uppercase">Buyer</dt>
                    <dd className="break-all text-brand-forest">{payment.buyerEmail}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="font-semibold tracking-wide text-brand-muted uppercase">Operator</dt>
                    <dd className="break-all text-brand-forest">{payment.operatorEmail}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="font-semibold tracking-wide text-brand-muted uppercase">Method</dt>
                    <dd className="text-brand-forest">{methodLabel(payment.cardType)}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </MobileList>
        </>
      )}
    </div>
  );
}
