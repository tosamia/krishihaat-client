"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  PackageOpen,
  Phone,
  ShoppingBag,
  Wallet,
  Wheat,
} from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { EmptyState, ErrorState, StatCardsSkeleton, TableSkeleton } from "@/components/dashboard/states";
import { BatchStatusBadge, OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { MobileList, TableWrap, Td, Th } from "@/components/dashboard/table-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useResource } from "@/hooks/use-resource";
import { getBatchOrders } from "@/lib/api/dashboard";
import { resolveBatchImage } from "@/lib/crop-images";
import { formatBdt, formatDateTime, formatHarvestDate, formatKg } from "@/lib/format";

const ORDER_STATUS_OPTIONS = [
  { value: "", label: "All order statuses" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
] as const;

const PAYMENT_STATUS_OPTIONS = [
  { value: "", label: "All payment states" },
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "refund_pending", label: "Refund Pending" },
] as const;

const SELECT_CLASS =
  "h-10 w-full cursor-pointer rounded-xl border border-brand-line-strong bg-white px-3 text-sm text-brand-forest outline-none focus-visible:border-brand-leaf focus-visible:ring-3 focus-visible:ring-brand-leaf/25 sm:w-auto";

/** Operator buyer list for one harvest batch, loaded from GET /batches/:id/orders. */
export function BatchOrdersView({ batchId }: { batchId: string }) {
  const { token } = useAuth();
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");

  const loadOrders = useCallback(
    (signal: AbortSignal) =>
      getBatchOrders(
        batchId,
        token ?? "",
        {
          ...(statusFilter ? { status: statusFilter } : {}),
          ...(paymentFilter ? { paymentStatus: paymentFilter } : {}),
        },
        signal,
      ),
    [batchId, token, statusFilter, paymentFilter],
  );
  const { data, error, loading, reload } = useResource(
    token && batchId ? `batch-orders:${batchId}:${statusFilter || "all"}:${paymentFilter || "all"}` : null,
    loadOrders,
  );

  if (!token) return null;

  const hasFilters = statusFilter !== "" || paymentFilter !== "";
  const orders = data?.orders ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="outline" size="sm" className="rounded-full">
          <Link href="/dashboard/operator/my-batches">
            <ArrowLeft aria-hidden />
            Back to My Batches
          </Link>
        </Button>
        {data?.batch && (
          <Button asChild variant="ghost" size="sm" className="rounded-full">
            <Link href={`/batches/${data.batch.id}`}>View public listing</Link>
          </Button>
        )}
      </div>

      {error && (
        <ErrorState message={error} onRetry={reload} />
      )}

      {loading && (
        <div className="space-y-6" aria-busy="true" aria-label="Loading batch orders">
          <div className="flex items-center gap-4 rounded-[1.75rem] border border-brand-line bg-white p-5 shadow-soft">
            <Skeleton className="size-16 shrink-0 rounded-2xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-24 rounded-full" />
              <Skeleton className="h-7 w-2/3 rounded-xl" />
              <Skeleton className="h-3 w-1/2 rounded-full" />
            </div>
          </div>
          <StatCardsSkeleton />
          <TableSkeleton rows={4} />
        </div>
      )}

      {!loading && !error && data && (
        <>
          <section className="flex flex-col gap-4 rounded-[1.75rem] border border-brand-line bg-white p-5 shadow-soft sm:flex-row sm:items-center sm:p-6">
            <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl border border-brand-line bg-brand-cream-deep">
              <Image
                src={resolveBatchImage(data.batch)}
                alt={`${data.batch.cropName} harvest`}
                fill
                unoptimized
                sizes="80px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="eyebrow">Batch Orders</p>
              <h1 className="mt-1 font-display text-2xl font-semibold break-words text-brand-forest sm:text-3xl">
                {data.batch.title}
              </h1>
              <p className="mt-1.5 text-sm text-brand-muted">
                {data.batch.cropName} · {data.batch.farmName || data.batch.operatorName} ·{" "}
                {data.batch.district}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-brand-muted">
                <BatchStatusBadge status={data.batch.status} />
                <span>Harvest on {formatHarvestDate(data.batch.harvestDate)}</span>
                <span aria-hidden>·</span>
                <span>{formatBdt(data.batch.pricePerKg)} / kg</span>
                <span aria-hidden>·</span>
                <span>Min order {formatKg(data.batch.minOrderKg)}</span>
              </div>
            </div>
          </section>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" data-testid="batch-order-summary">
            <StatCard
              label="Total Orders"
              value={data.summary.totalOrders.toLocaleString("en-US")}
              hint="All orders for this batch"
              icon={ShoppingBag}
            />
            <StatCard
              label="Total Kg Sold"
              value={formatKg(data.summary.totalKgSold)}
              hint="Reserved + sold kilograms"
              icon={Wheat}
            />
            <StatCard
              label="Kg Left"
              value={formatKg(data.summary.kgLeft)}
              hint="Still available in this batch"
              icon={PackageOpen}
            />
            <StatCard
              label="Revenue (BDT)"
              value={formatBdt(data.summary.revenue)}
              hint="From valid payments only"
              icon={Wallet}
            />
          </div>

          <div className="flex flex-col gap-3 rounded-[1.5rem] border border-brand-line bg-white p-4 shadow-soft sm:flex-row sm:items-end sm:justify-between">
            <div className="grid flex-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="batch-orders-status" className="mb-1.5 block text-[0.68rem] font-semibold tracking-[0.08em] text-brand-muted uppercase">
                  Order status
                </label>
                <select
                  id="batch-orders-status"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className={SELECT_CLASS}
                >
                  {ORDER_STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="batch-orders-payment" className="mb-1.5 block text-[0.68rem] font-semibold tracking-[0.08em] text-brand-muted uppercase">
                  Payment status
                </label>
                <select
                  id="batch-orders-payment"
                  value={paymentFilter}
                  onChange={(event) => setPaymentFilter(event.target.value)}
                  className={SELECT_CLASS}
                >
                  {PAYMENT_STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {hasFilters && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-full"
                  onClick={() => {
                    setStatusFilter("");
                    setPaymentFilter("");
                  }}
                >
                  Clear filters
                </Button>
              )}
              <p className="text-xs font-semibold whitespace-nowrap text-brand-muted" data-testid="batch-orders-count">
                {orders.length} {orders.length === 1 ? "order" : "orders"}
                {hasFilters ? " shown" : ""}
              </p>
            </div>
          </div>

          {orders.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title={hasFilters ? "No orders match these filters" : "No pre-orders for this batch yet"}
              description={
                hasFilters
                  ? "Try a different order or payment status, or clear the filters to see every buyer."
                  : "When buyers pre-order this harvest, their contact, delivery and payment details will appear here."
              }
              action={
                hasFilters ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-full"
                    onClick={() => {
                      setStatusFilter("");
                      setPaymentFilter("");
                    }}
                  >
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              <TableWrap label="Buyer orders for this batch" minWidth="min-w-[78rem]">
                <thead>
                  <tr>
                    <Th>Buyer</Th>
                    <Th>Phone</Th>
                    <Th>Delivery</Th>
                    <Th className="text-right">Quantity</Th>
                    <Th className="text-right">Amount</Th>
                    <Th>Order status</Th>
                    <Th>Payment</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-line">
                  {orders.map((order) => (
                    <tr key={order.id} data-testid="batch-order-row" className="transition-colors hover:bg-brand-cream/60">
                      <Td>
                        <p className="font-semibold text-brand-forest">{order.buyerName}</p>
                        <p className="mt-0.5 text-xs break-all text-brand-muted">{order.buyerEmail}</p>
                        <p className="mt-0.5 font-mono text-[0.65rem] text-brand-muted">{order.tranId}</p>
                      </Td>
                      <Td className="whitespace-nowrap">{order.buyerPhone}</Td>
                      <Td className="max-w-[17rem]">
                        <p className="font-semibold text-brand-forest">{order.deliveryDistrict}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-brand-muted">{order.deliveryAddress}</p>
                      </Td>
                      <Td className="text-right font-semibold whitespace-nowrap">{formatKg(order.quantityKg)}</Td>
                      <Td className="text-right font-semibold whitespace-nowrap">{formatBdt(order.totalAmount)}</Td>
                      <Td>
                        <OrderStatusBadge status={order.status} />
                      </Td>
                      <Td>
                        <PaymentStatusBadge status={order.paymentStatus} />
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>

              <MobileList>
                {orders.map((order) => (
                  <article
                    key={order.id}
                    data-testid="batch-order-card"
                    className="rounded-[1.5rem] border border-brand-line bg-white p-4 shadow-soft"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-brand-forest">{order.buyerName}</p>
                        <p className="mt-0.5 text-xs break-all text-brand-muted">{order.buyerEmail}</p>
                      </div>
                      <p className="font-display text-lg font-semibold whitespace-nowrap text-brand-forest">
                        {formatBdt(order.totalAmount)}
                      </p>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
                    <dl className="mt-4 space-y-3 border-t border-brand-line pt-3 text-sm">
                      <div className="flex items-start gap-2">
                        <Phone className="mt-0.5 size-3.5 shrink-0 text-brand-muted" aria-hidden />
                        <div>
                          <dt className="sr-only">Phone</dt>
                          <dd className="text-brand-forest">{order.buyerPhone}</dd>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="mt-0.5 size-3.5 shrink-0 text-brand-muted" aria-hidden />
                        <div>
                          <dt className="sr-only">Delivery address</dt>
                          <dd className="text-brand-forest">
                            {order.deliveryDistrict} — {order.deliveryAddress}
                          </dd>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-xs font-semibold tracking-wide text-brand-muted uppercase">Quantity</dt>
                        <dd className="font-semibold text-brand-forest">{formatKg(order.quantityKg)}</dd>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-xs font-semibold tracking-wide text-brand-muted uppercase">Placed</dt>
                        <dd className="text-xs text-brand-forest">{formatDateTime(order.createdAt)}</dd>
                      </div>
                    </dl>
                    <p className="mt-3 border-t border-brand-line pt-3 font-mono text-[0.68rem] break-all text-brand-muted">
                      {order.tranId}
                    </p>
                  </article>
                ))}
              </MobileList>
            </>
          )}
        </>
      )}
    </div>
  );
}
