import Link from "next/link";
import {
  Check,
  CircleDollarSign,
  Clock3,
  CreditCard,
  Lock,
  MapPin,
  Package,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatBdt, formatDateTime, formatHarvestDate, formatKg } from "@/lib/format";
import type { Order } from "@/types/api";

interface CheckoutPanelProps {
  order: Order;
  /** Clears the local checkout view so the buyer can start another pre-order. */
  onStartAnother?: () => void;
}

const CHECKOUT_STEPS = [
  {
    key: "reserved",
    title: "Order reserved",
    description: "Saved as pending and unpaid with a unique transaction ID.",
    state: "done" as const,
  },
  {
    key: "payment",
    title: "SSLCommerz checkout",
    description: "Secure BDT payment through the SSLCommerz sandbox.",
    state: "next" as const,
  },
  {
    key: "confirmed",
    title: "Verified & confirmed",
    description: "Our server validates the payment before anything is marked paid.",
    state: "locked" as const,
  },
];

/**
 * Checkout UI prepared for the Phase 05 SSLCommerz integration.
 * It only reflects the real server response (pending / unpaid) and never
 * simulates a successful payment or unlocks the confirmation step.
 */
export function CheckoutPanel({ order, onStartAnother }: CheckoutPanelProps) {
  return (
    <div
      data-testid="checkout-panel"
      data-order-status={order.status}
      data-payment-status={order.paymentStatus}
      className="overflow-hidden rounded-[1.9rem] border border-brand-leaf/30 bg-white shadow-lift"
    >
      <div className="relative overflow-hidden bg-brand-forest px-5 pt-5 pb-6 text-brand-cream sm:px-6">
        <div aria-hidden className="field-dots absolute inset-0 opacity-25" />
        <div className="relative flex items-start justify-between gap-3">
          <div>
            <span className="eyebrow eyebrow-on-dark">Checkout</span>
            <h3 className="mt-2 font-display text-[1.65rem] leading-[1.1] font-semibold text-brand-cream">
              Complete your pre-order
            </h3>
          </div>
          <Badge className="border border-brand-gold/30 bg-brand-gold/15 text-brand-gold">
            <Clock3 aria-hidden />
            Payment pending
          </Badge>
        </div>
        <p className="relative mt-3 text-[0.83rem] leading-relaxed text-brand-cream/75">
          Order <span className="font-mono text-[0.78rem] text-brand-gold">{order.tranId}</span>{" "}
          was placed on {formatDateTime(order.createdAt)}. No payment has been taken yet.
        </p>
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        <ol className="grid gap-2.5" aria-label="Checkout progress">
          {CHECKOUT_STEPS.map((step, index) => (
            <li
              key={step.key}
              className={
                step.state === "done"
                  ? "flex items-start gap-3 rounded-2xl border border-brand-leaf/25 bg-brand-leaf-soft/60 px-3.5 py-3"
                  : step.state === "next"
                    ? "flex items-start gap-3 rounded-2xl border border-brand-gold/50 bg-brand-gold-soft/60 px-3.5 py-3"
                    : "flex items-start gap-3 rounded-2xl border border-brand-line bg-brand-cream/50 px-3.5 py-3 opacity-80"
              }
            >
              <span
                className={
                  step.state === "done"
                    ? "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-leaf text-white"
                    : step.state === "next"
                      ? "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-gold text-brand-forest"
                      : "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-line text-brand-muted"
                }
              >
                {step.state === "done" ? (
                  <Check aria-hidden className="size-3.5" />
                ) : step.state === "next" ? (
                  <CreditCard aria-hidden className="size-3.5" />
                ) : (
                  <Lock aria-hidden className="size-3.5" />
                )}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-brand-forest">
                  <span className="mr-1.5 text-[0.7rem] font-bold text-brand-muted">
                    {index + 1}.
                  </span>
                  {step.title}
                  {step.state === "next" && (
                    <span className="ml-2 rounded-full bg-brand-forest px-2 py-0.5 text-[0.6rem] font-bold tracking-wide text-brand-gold uppercase">
                      Next
                    </span>
                  )}
                </p>
                <p className="mt-0.5 text-[0.78rem] leading-relaxed text-brand-muted">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="rounded-2xl border border-brand-line bg-brand-cream/60 p-4">
          <p className="text-[0.66rem] font-semibold tracking-[0.15em] text-brand-muted uppercase">
            Order summary
          </p>
          <div className="mt-3 flex items-start gap-2.5">
            <Package aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-leaf-deep" />
            <div className="min-w-0">
              <p className="text-sm leading-snug font-semibold text-brand-forest">
                {order.batchTitle}
              </p>
              <p className="mt-0.5 text-[0.76rem] text-brand-muted">
                {order.cropName} · {order.farmName || "Verified farmer group"}
              </p>
            </div>
          </div>

          <div className="dashed-rule my-3.5" />

          <dl className="space-y-2 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-brand-muted">
                {formatKg(order.quantityKg)} × {formatBdt(order.pricePerKg)}/kg
              </dt>
              <dd className="font-medium text-brand-forest">
                {formatBdt(order.quantityKg * order.pricePerKg)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-1.5 text-brand-muted">
                <Truck aria-hidden className="size-3.5" />
                Delivery charge
              </dt>
              <dd className="font-medium text-brand-forest">{formatBdt(order.deliveryCharge)}</dd>
            </div>
            <div className="dashed-rule my-1" />
            <div className="flex items-center justify-between gap-3">
              <dt className="font-semibold text-brand-forest">Total payable</dt>
              <dd className="font-display text-[1.35rem] leading-none font-semibold text-brand-forest">
                {formatBdt(order.totalAmount)}
              </dd>
            </div>
          </dl>

          <div className="mt-3.5 flex flex-wrap gap-2">
            <Badge variant="harvest">Order: {order.status}</Badge>
            <Badge variant="outline" className="capitalize">
              Payment: {order.paymentStatus.replace("_", " ")}
            </Badge>
          </div>
        </div>

        <div className="grid gap-2.5 text-[0.82rem] leading-relaxed text-brand-muted sm:grid-cols-2">
          <div className="rounded-2xl border border-brand-line bg-white p-3.5">
            <p className="flex items-center gap-1.5 text-[0.64rem] font-semibold tracking-[0.14em] text-brand-muted uppercase">
              <MapPin aria-hidden className="size-3.5" />
              Deliver to
            </p>
            <p className="mt-1.5 font-semibold text-brand-forest">{order.buyerName}</p>
            <p>{order.deliveryAddress}</p>
            <p>
              {order.deliveryDistrict} · {order.buyerPhone}
            </p>
          </div>
          <div className="rounded-2xl border border-brand-line bg-white p-3.5">
            <p className="flex items-center gap-1.5 text-[0.64rem] font-semibold tracking-[0.14em] text-brand-muted uppercase">
              <CircleDollarSign aria-hidden className="size-3.5" />
              Harvest & buyer
            </p>
            <p className="mt-1.5 font-semibold text-brand-forest">
              Harvest on {formatHarvestDate(order.harvestDate)}
            </p>
            <p>{order.buyerEmail}</p>
            <p className="text-[0.72rem]">Price locked at order time.</p>
          </div>
        </div>

        <div className="rounded-2xl border border-dashed border-brand-gold-deep/50 bg-brand-gold-soft/50 p-4">
          <div className="flex items-start gap-2.5">
            <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-forest" />
            <p className="text-[0.8rem] leading-relaxed text-brand-forest/85">
              <span className="font-semibold">SSLCommerz sandbox checkout is next.</span> The
              online gateway opens in the next phase. Your order stays saved as pending and
              unpaid, stock is not reserved until a validated payment, and this page never
              simulates a successful payment.
            </p>
          </div>
          <Button
            type="button"
            disabled
            aria-disabled="true"
            className="mt-3.5 w-full rounded-full"
          >
            <Lock aria-hidden />
            Pay with SSLCommerz — coming soon
          </Button>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button asChild variant="outline" className="flex-1 rounded-full">
            <Link href="/dashboard/user/orders">View my orders</Link>
          </Button>
          {onStartAnother && (
            <Button
              type="button"
              variant="ghost"
              className="flex-1 rounded-full"
              onClick={onStartAnother}
            >
              Start another pre-order
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
