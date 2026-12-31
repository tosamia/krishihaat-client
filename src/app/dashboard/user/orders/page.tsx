"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { Download, ShoppingBag } from "lucide-react";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/dashboard/states";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { MobileList, TableWrap, Td, Th } from "@/components/dashboard/table-shell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/providers/auth-provider";
import { resolveOrderImage } from "@/lib/crop-images";
import { downloadInvoice, getMyOrders } from "@/lib/api/dashboard";
import { formatBdt, formatHarvestDate, formatKg } from "@/lib/format";
import { useResource } from "@/hooks/use-resource";
import type { Order } from "@/types/api";
import { cn } from "@/lib/utils";

const ORDER_FILTERS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
] as const;

function InvoiceButton({ order }: { order: Order }) {
  const { token } = useAuth();
  const [busy, setBusy] = useState(false);
  if (!token || order.paymentStatus !== "paid" ||
      !["confirmed", "dispatched", "delivered"].includes(order.status)) return null;

  return (
    <Button
      variant="link"
      size="xs"
      className="flex px-0"
      disabled={busy}
      aria-label={`Download PDF invoice for ${order.batchTitle}`}
      onClick={async () => {
        setBusy(true);
        try {
          await downloadInvoice(token, order.id);
          toast.success("Invoice download started");
        } catch {
          toast.error("Invoice unavailable. Refresh your orders and try again.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <Download aria-hidden />
      {busy ? "Preparing..." : "Invoice PDF"}
    </Button>
  );
}

function Thumbnail({ order }: { order: Order }) {
  return (
    <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-brand-line bg-brand-cream-deep">
      <Image
        src={resolveOrderImage(order)}
        alt={`${order.cropName} harvest`}
        fill
        unoptimized
        sizes="48px"
        className="object-cover"
      />
    </div>
  );
}

export default function UserOrdersPage() {
  const { token } = useAuth();
  const [status, setStatus] = useState("");

  const loadOrders = useCallback(
    (signal: AbortSignal) => getMyOrders(token ?? "", status ? { status } : {}, signal),
    [token, status],
  );
  const { data, error, loading, reload } = useResource(
    token ? `buyer-orders:${status || "all"}` : null,
    loadOrders,
  );

  const activeFilter = ORDER_FILTERS.find((filter) => filter.value === status);
  const orders = data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">My Orders</span>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-brand-forest sm:text-4xl">
            Your pre-orders
          </h1>
          <p className="mt-2 max-w-xl text-sm text-brand-muted">
            Every harvest you have reserved, with its live order status and payment state.
          </p>
        </div>
        <Button asChild variant="outline" className="rounded-full">
          <Link href="/batches">Browse harvests</Link>
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter orders by status">
        {ORDER_FILTERS.map((filter) => {
          const isActive = status === filter.value;
          return (
            <button
              key={filter.value || "all"}
              type="button"
              data-testid={`order-filter-${filter.value || "all"}`}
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

      {!loading && !error && data && (
        <p className="text-xs font-semibold tracking-wide text-brand-muted" data-testid="orders-count">
          {orders.length} {orders.length === 1 ? "order" : "orders"}
          {status ? ` with status “${activeFilter?.label ?? status}”` : " in total"}
        </p>
      )}

      {error && <ErrorState message={error} onRetry={reload} />}

      {loading && <TableSkeleton rows={4} />}

      {!loading && !error && orders.length === 0 && (
        <EmptyState
          icon={ShoppingBag}
          title={status ? `No ${(activeFilter?.label ?? status).toLowerCase()} orders` : "No pre-orders yet"}
          description={
            status
              ? "None of your harvest pre-orders currently have this status. Try clearing the filter."
              : "When you reserve kilograms from an open harvest, your order will appear here with its status and payment details."
          }
          action={
            status ? (
              <Button type="button" variant="outline" className="rounded-full" onClick={() => setStatus("")}>
                Clear filter
              </Button>
            ) : (
              <Button asChild className="rounded-full">
                <Link href="/batches">Browse open harvests</Link>
              </Button>
            )
          }
        />
      )}

      {!loading && !error && orders.length > 0 && (
        <>
          <TableWrap label="My pre-orders" minWidth="min-w-[64rem]">
            <thead>
              <tr>
                <Th>Harvest</Th>
                <Th>Farm</Th>
                <Th className="text-right">Quantity</Th>
                <Th className="text-right">Total</Th>
                <Th>Harvest date</Th>
                <Th>Order status</Th>
                <Th>Payment</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-line">
              {orders.map((order) => (
                <tr key={order.id} className="transition-colors hover:bg-brand-cream/60">
                  <Td>
                    <div className="flex items-center gap-3">
                      <Thumbnail order={order} />
                      <div className="min-w-0">
                        <p className="max-w-[15rem] truncate font-semibold text-brand-forest">{order.batchTitle}</p>
                        <p className="mt-0.5 text-xs text-brand-muted">{order.cropName}</p>
                        <p className="mt-0.5 font-mono text-[0.68rem] text-brand-muted">{order.tranId}</p>
                      </div>
                    </div>
                  </Td>
                  <Td className="max-w-[11rem] truncate text-sm">{order.farmName || "—"}</Td>
                  <Td className="text-right font-semibold whitespace-nowrap">{formatKg(order.quantityKg)}</Td>
                  <Td className="text-right font-semibold whitespace-nowrap">{formatBdt(order.totalAmount)}</Td>
                  <Td className="whitespace-nowrap">{formatHarvestDate(order.harvestDate)}</Td>
                  <Td>
                    <OrderStatusBadge status={order.status} />
                  </Td>
                  <Td>
                    <PaymentStatusBadge status={order.paymentStatus} />
                    <InvoiceButton order={order} />
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>

          <MobileList>
            {orders.map((order) => (
              <article
                key={order.id}
                data-testid="order-card"
                className="rounded-[1.5rem] border border-brand-line bg-white p-4 shadow-soft"
              >
                <div className="flex items-start gap-3">
                  <Thumbnail order={order} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-brand-forest">{order.batchTitle}</p>
                    <p className="mt-0.5 text-xs text-brand-muted">
                      {order.cropName} · {order.farmName || "Farm"}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <OrderStatusBadge status={order.status} />
                  <PaymentStatusBadge status={order.paymentStatus} />
                  <InvoiceButton order={order} />
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-brand-line pt-3 text-sm">
                  <div>
                    <dt className="text-[0.68rem] font-semibold tracking-wide text-brand-muted uppercase">Quantity</dt>
                    <dd className="mt-0.5 font-semibold text-brand-forest">{formatKg(order.quantityKg)}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.68rem] font-semibold tracking-wide text-brand-muted uppercase">Total</dt>
                    <dd className="mt-0.5 font-semibold text-brand-forest">{formatBdt(order.totalAmount)}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.68rem] font-semibold tracking-wide text-brand-muted uppercase">Harvest date</dt>
                    <dd className="mt-0.5 text-brand-forest">{formatHarvestDate(order.harvestDate)}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.68rem] font-semibold tracking-wide text-brand-muted uppercase">Transaction</dt>
                    <dd className="mt-0.5 font-mono text-xs text-brand-forest">{order.tranId}</dd>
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
