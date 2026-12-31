"use client";

import { useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Clock3,
  CreditCard,
  Package,
  ReceiptText,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/dashboard/status-badge";
import { useAuth } from "@/components/providers/auth-provider";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { useResource } from "@/hooks/use-resource";
import { getPaymentResult } from "@/lib/api/payments";
import { resolveOrderImage } from "@/lib/crop-images";
import { formatBdt, formatDateTime, formatHarvestDate, formatKg } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { PaymentResultData } from "@/types/api";

export type PaymentResultMode = "success" | "fail" | "cancel";

type Tone = "success" | "warning" | "danger" | "info";

const TONE_STYLES: Record<Tone, { chip: string; eyebrow: string; card: string }> = {
  success: {
    chip: "bg-brand-leaf-soft text-brand-forest",
    eyebrow: "text-brand-leaf-deep",
    card: "border-brand-leaf/30",
  },
  warning: {
    chip: "bg-brand-gold-soft text-brand-forest",
    eyebrow: "text-brand-gold-deep",
    card: "border-brand-gold/60",
  },
  danger: {
    chip: "bg-brand-clay/10 text-brand-clay",
    eyebrow: "text-brand-clay",
    card: "border-brand-clay/30",
  },
  info: {
    chip: "bg-brand-cream-deep text-brand-forest",
    eyebrow: "text-brand-leaf-deep",
    card: "border-brand-line",
  },
};

/** Public skeleton shown while the route resolves (also the Suspense fallback). */
export function PaymentResultSkeleton() {
  return (
    <div className="relative flex flex-1 items-center justify-center py-16 sm:py-20">
      <Container className="flex justify-center">
        <div
          aria-busy="true"
          aria-label="Loading payment result"
          className="w-full max-w-2xl animate-pulse rounded-[2rem] border border-brand-line bg-white p-7 shadow-card sm:p-9"
        >
          <div className="mx-auto size-14 rounded-2xl bg-brand-cream-deep" />
          <div className="mx-auto mt-5 h-3 w-28 rounded-full bg-brand-cream-deep" />
          <div className="mx-auto mt-3 h-8 w-3/4 rounded-xl bg-brand-cream-deep" />
          <div className="mx-auto mt-3 h-4 w-5/6 rounded-full bg-brand-cream-deep" />
          <div className="mt-7 h-40 rounded-2xl bg-brand-cream" />
        </div>
      </Container>
    </div>
  );
}

function ResultCard({
  tone,
  icon,
  eyebrow,
  title,
  testId,
  outcome,
  children,
}: {
  tone: Tone;
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  testId: string;
  outcome: string;
  children: React.ReactNode;
}) {
  const styles = TONE_STYLES[tone];
  return (
    <div
      data-testid={testId}
      data-outcome={outcome}
      className={cn(
        "relative overflow-hidden rounded-[2rem] border bg-white p-6 shadow-card sm:p-9",
        styles.card,
      )}
    >
      <div aria-hidden className="hero-glow pointer-events-none absolute inset-x-0 top-0 h-40 opacity-50" />
      <div className="relative">
        <div className="flex flex-col items-center text-center">
          <span
            className={cn(
              "flex size-14 items-center justify-center rounded-2xl",
              styles.chip,
            )}
          >
            {icon}
          </span>
          <p
            className={cn(
              "mt-5 text-[0.68rem] font-semibold tracking-[0.18em] uppercase",
              styles.eyebrow,
            )}
          >
            {eyebrow}
          </p>
          <h1 className="mt-2 max-w-xl font-display text-[1.9rem] leading-[1.1] font-semibold tracking-[-0.02em] text-brand-forest sm:text-[2.35rem]">
            {title}
          </h1>
        </div>
        <div className="mt-4 space-y-5">{children}</div>
      </div>
    </div>
  );
}

function Lead({ children }: { children: React.ReactNode }) {
  return (
    <p className="mx-auto max-w-xl text-center text-[0.93rem] leading-relaxed text-brand-muted">
      {children}
    </p>
  );
}

function ActionRow({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:justify-center">
      {children}
    </div>
  );
}

/** Order + validated payment receipt. Only render for buyer-owned results. */
function OrderReceipt({ data }: { data: PaymentResultData }) {
  const { order, payment } = data;
  return (
    <div
      data-testid="payment-receipt"
      className="overflow-hidden rounded-2xl border border-brand-line bg-brand-cream/50 text-left"
    >
      <div className="flex items-start gap-3 border-b border-brand-line bg-white p-4 sm:p-5">
        <div className="relative size-14 shrink-0 overflow-hidden rounded-xl border border-brand-line bg-brand-cream-deep">
          <Image
            src={resolveOrderImage(order)}
            alt={`${order.cropName} harvest`}
            fill
            unoptimized
            sizes="56px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-snug font-semibold text-brand-forest sm:text-[0.95rem]">
            {order.batchTitle}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[0.78rem] text-brand-muted">
            <span>{order.cropName}</span>
            <span aria-hidden>·</span>
            <span>{order.farmName || "Verified farmer group"}</span>
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
        </div>
      </div>

      <dl className="grid gap-x-6 gap-y-3 p-4 text-sm sm:grid-cols-2 sm:p-5">
        <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-start sm:gap-0.5">
          <dt className="flex items-center gap-1.5 text-[0.72rem] font-semibold tracking-wide text-brand-muted uppercase">
            <Package aria-hidden className="size-3.5 text-brand-leaf-deep" />
            Quantity
          </dt>
          <dd className="font-semibold text-brand-forest">{formatKg(order.quantityKg)}</dd>
        </div>
        <div className="min-w-0 sm:col-span-2">
          <dt className="flex items-center gap-1.5 text-[0.72rem] font-semibold tracking-wide text-brand-muted uppercase">
            Buyer
          </dt>
          <dd className="mt-0.5 truncate text-[0.82rem] font-medium text-brand-forest">
            {order.buyerName} · {order.buyerEmail}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-start sm:gap-0.5">
          <dt className="flex items-center gap-1.5 text-[0.72rem] font-semibold tracking-wide text-brand-muted uppercase">
            <ReceiptText aria-hidden className="size-3.5 text-brand-leaf-deep" />
            Total amount
          </dt>
          <dd className="font-display text-[1.15rem] leading-none font-semibold text-brand-forest">
            {formatBdt(order.totalAmount)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-start sm:gap-0.5">
          <dt className="flex items-center gap-1.5 text-[0.72rem] font-semibold tracking-wide text-brand-muted uppercase">
            <CalendarDays aria-hidden className="size-3.5 text-brand-leaf-deep" />
            Harvest date
          </dt>
          <dd className="font-medium text-brand-forest">{formatHarvestDate(order.harvestDate)}</dd>
        </div>
        <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-start sm:gap-0.5">
          <dt className="flex items-center gap-1.5 text-[0.72rem] font-semibold tracking-wide text-brand-muted uppercase">
            <CreditCard aria-hidden className="size-3.5 text-brand-leaf-deep" />
            Transaction ID
          </dt>
          <dd className="font-mono text-[0.78rem] font-semibold break-all text-brand-forest">
            {order.tranId}
          </dd>
        </div>
        {payment && (
          <>
            <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-start sm:gap-0.5">
              <dt className="text-[0.72rem] font-semibold tracking-wide text-brand-muted uppercase">
                SSLCommerz validation ID
              </dt>
              <dd className="font-mono text-[0.78rem] break-all text-brand-forest">
                {payment.valId || "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-start sm:gap-0.5">
              <dt className="text-[0.72rem] font-semibold tracking-wide text-brand-muted uppercase">
                Payment method
              </dt>
              <dd className="font-medium text-brand-forest">{payment.cardType || "SSLCommerz"}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-start sm:gap-0.5">
              <dt className="text-[0.72rem] font-semibold tracking-wide text-brand-muted uppercase">
                Verified on
              </dt>
              <dd className="font-medium text-brand-forest">{formatDateTime(payment.createdAt)}</dd>
            </div>
          </>
        )}
        <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-start sm:gap-0.5">
          <dt className="text-[0.72rem] font-semibold tracking-wide text-brand-muted uppercase">
            Order placed
          </dt>
          <dd className="font-medium text-brand-forest">{formatDateTime(order.createdAt)}</dd>
        </div>
      </dl>
    </div>
  );
}

function orderSummaryLine(order: PaymentResultData["order"]): string {
  return `${formatKg(order.quantityKg)} of ${order.batchTitle} for ${formatBdt(order.totalAmount)}`;
}

const REASON_COPY: Record<
  "fail" | "cancel",
  Record<string, { tone: Tone; eyebrow: string; title: string; body: string }>
> = {
  fail: {
    verification_unavailable: {
      tone: "warning",
      eyebrow: "Payment not verified yet",
      title: "We couldn't reach SSLCommerz to verify this payment",
      body: "No order was confirmed and no stock was reserved. If you completed a payment, it will be confirmed automatically once SSLCommerz responds — check My Orders in a moment.",
    },
    verification_failed: {
      tone: "danger",
      eyebrow: "Payment not verified",
      title: "Payment could not be verified — nothing was charged",
      body: "SSLCommerz did not validate these payment details, so no order was confirmed and no stock was reserved. The order stays pending and unpaid; return to the harvest batch to try checkout again.",
    },
    order_not_found: {
      tone: "warning",
      eyebrow: "Payment failed",
      title: "We couldn't find that order",
      body: "No order matches this transaction reference, so nothing was charged and no stock was reserved. Sign in and check My Orders, or contact support with your transaction ID.",
    },
    invalid_callback: {
      tone: "warning",
      eyebrow: "Payment failed",
      title: "We couldn't read that payment response",
      body: "The response from the payment gateway was incomplete, so nothing was charged and no order was changed. Return to the harvest page to start checkout again.",
    },
    order_not_payable: {
      tone: "warning",
      eyebrow: "Payment failed",
      title: "This order is no longer awaiting payment",
      body: "No new payment was applied to this order. It may already be paid, cancelled or closed — check My Orders for its latest status.",
    },
    default: {
      tone: "danger",
      eyebrow: "Payment failed",
      title: "Payment failed — nothing was charged",
      body: "The payment was not completed, so nothing was charged and no stock was reserved. You can return to the harvest batch and try again.",
    },
  },
  cancel: {
    invalid_callback: {
      tone: "warning",
      eyebrow: "Checkout cancelled",
      title: "Checkout was cancelled — nothing was charged",
      body: "The response from the payment gateway was incomplete, so nothing was charged and no order was changed. You can return to the harvest page whenever you are ready.",
    },
    order_not_found: {
      tone: "warning",
      eyebrow: "Checkout cancelled",
      title: "Checkout was cancelled — nothing was charged",
      body: "No order matches this transaction reference, so nothing was charged and no stock was reserved. Sign in and check My Orders, or browse open harvests.",
    },
    order_not_payable: {
      tone: "warning",
      eyebrow: "Checkout cancelled",
      title: "This order is no longer awaiting payment",
      body: "No payment was taken for this checkout attempt. The order may already be paid, cancelled or closed — check My Orders for its latest status.",
    },
    default: {
      tone: "warning",
      eyebrow: "Checkout cancelled",
      title: "Checkout cancelled — nothing was charged",
      body: "You left the SSLCommerz checkout before paying, so nothing was charged and no stock was reserved. Your order was not confirmed — return to the harvest batch whenever you are ready to try again.",
    },
  },
};

/**
 * Result screen for the three official payment routes:
 *   /payment/success  — confirmed order receipt OR "sold out, refund pending"
 *   /payment/fail     — failed payment ("nothing was charged")
 *   /payment/cancel   — cancelled checkout ("nothing was charged")
 *
 * The query string only carries routing hints. The displayed status always
 * comes from the buyer-owned order + payment record fetched with the JWT.
 */
export function PaymentResultView({ mode }: { mode: PaymentResultMode }) {
  const searchParams = useSearchParams();
  const tranId = (searchParams?.get("tranId") ?? "").trim();
  const reason = (searchParams?.get("reason") ?? "").trim();
  const { user, token, loading: authLoading } = useAuth();

  const loadResult = useCallback(
    (signal: AbortSignal) => getPaymentResult(tranId, token ?? "", signal),
    [tranId, token],
  );
  const resource = useResource<PaymentResultData>(
    token && tranId ? `${mode}:${tranId}:${token.slice(-12)}` : null,
    loadResult,
  );

  const isCancel = mode === "cancel";
  const myOrdersHref = "/dashboard/user/orders";
  const currentPath = `/payment/${mode}${tranId ? `?tranId=${encodeURIComponent(tranId)}` : ""}`;
  const loginHref = `/login?next=${encodeURIComponent(currentPath)}`;

  const shell = (content: React.ReactNode) => (
    <div className="relative flex flex-1 items-start justify-center py-10 sm:py-14">
      <Container className="flex justify-center">
        <div className="w-full max-w-2xl">{content}</div>
      </Container>
    </div>
  );

  // ---- Success route -------------------------------------------------------
  if (mode === "success") {
    if (!tranId) {
      return shell(
        <ResultCard
          tone="warning"
          icon={<CircleAlert aria-hidden className="size-7" />}
          eyebrow="Payment status"
          title="We couldn't find that payment"
          testId="payment-success-missing"
          outcome="missing"
        >
          <Lead>
            This payment link is incomplete. Open your orders to see the latest status of every
            pre-order.
          </Lead>
          <ActionRow>
            <Button asChild className="rounded-full">
              <Link href={myOrdersHref}>
                <ShoppingBag aria-hidden />
                View my orders
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/batches">Browse harvests</Link>
            </Button>
          </ActionRow>
        </ResultCard>,
      );
    }

    if (authLoading) return <PaymentResultSkeleton />;

    if (!user || !token) {
      return shell(
        <ResultCard
          tone="info"
          icon={<ShieldCheck aria-hidden className="size-7" />}
          eyebrow="Payment status"
          title="Sign in to view your payment confirmation"
          testId="payment-login-required"
          outcome="login_required"
        >
          <Lead>
            Payment confirmations are private to the buyer who placed the order. Sign in with the
            account you used at checkout to see your receipt and order status.
          </Lead>
          <ActionRow>
            <Button asChild className="rounded-full">
              <Link href={loginHref}>Sign in to continue</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/batches">Browse harvests</Link>
            </Button>
          </ActionRow>
        </ResultCard>,
      );
    }

    if (resource.loading) return <PaymentResultSkeleton />;

    if (resource.error || !resource.data) {
      const notFound = resource.errorStatus === 404;
      return shell(
        <ResultCard
          tone={notFound ? "warning" : "danger"}
          icon={notFound ? <CircleAlert aria-hidden className="size-7" /> : <ShieldAlert aria-hidden className="size-7" />}
          eyebrow="Payment status"
          title={notFound ? "Payment not found" : "We couldn't load this payment"}
          testId="payment-success-error"
          outcome={notFound ? "not_found" : "error"}
        >
          <Lead>
            {notFound
              ? "We couldn't find an order with this transaction ID for your account. Check My Orders to see all of your pre-orders."
              : (resource.error ?? "Something went wrong while loading this payment.")}
          </Lead>
          <ActionRow>
            {!notFound && (
              <Button type="button" onClick={resource.reload} className="rounded-full">
                <RefreshCw aria-hidden />
                Try again
              </Button>
            )}
            <Button asChild variant={notFound ? "default" : "outline"} className="rounded-full">
              <Link href={myOrdersHref}>
                <ShoppingBag aria-hidden />
                View my orders
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/batches">Browse harvests</Link>
            </Button>
          </ActionRow>
        </ResultCard>,
      );
    }

    const { order } = resource.data;
    const isPaidActive =
      order.paymentStatus === "paid" &&
      (order.status === "confirmed" ||
        order.status === "dispatched" ||
        order.status === "delivered");

    if (order.paymentStatus === "refund_pending") {
      return shell(
        <ResultCard
          tone="warning"
          icon={<Package aria-hidden className="size-7" />}
          eyebrow="Sold out · refund pending"
          title="Sold out, refund pending"
          testId="payment-sold-out"
          outcome="refund_pending"
        >
          <Lead>
            This harvest batch sold out before your payment could be confirmed, so the kilograms
            could not be reserved. Your payment of{" "}
            <strong className="font-semibold text-brand-forest">
              {formatBdt(order.totalAmount)}
            </strong>{" "}
            for transaction{" "}
            <span className="font-mono text-[0.82rem] break-all text-brand-forest">
              {order.tranId}
            </span>{" "}
            was received and is marked for refund. Your order is cancelled and no stock was
            deducted for it — our team will process the refund to your original payment method.
          </Lead>
          <OrderReceipt data={resource.data} />
          <ActionRow>
            <Button asChild className="rounded-full">
              <Link href={myOrdersHref}>
                <ShoppingBag aria-hidden />
                View my orders
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href={`/batches/${order.batchId}`}>
                <ArrowLeft aria-hidden />
                Back to harvest batch
              </Link>
            </Button>
            <Button asChild variant="ghost" className="rounded-full">
              <Link href="/batches">Browse other harvests</Link>
            </Button>
          </ActionRow>
        </ResultCard>,
      );
    }

    if (isPaidActive) {
      return shell(
        <ResultCard
          tone="success"
          icon={<CheckCircle2 aria-hidden className="size-7" />}
          eyebrow="Payment confirmed"
          title="Your pre-order is confirmed"
          testId="payment-success"
          outcome="confirmed"
        >
          <Lead>
            Your payment was validated by our server and{" "}
            <strong className="font-semibold text-brand-forest">
              {orderSummaryLine(order)}
            </strong>{" "}
            is now reserved. The verified farmer group will prepare your harvest for delivery.
          </Lead>
          <OrderReceipt data={resource.data} />
          <ActionRow>
            <Button asChild className="rounded-full">
              <Link href={myOrdersHref}>
                <ShoppingBag aria-hidden />
                View my orders
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href={`/batches/${order.batchId}`}>
                <ArrowLeft aria-hidden />
                Back to harvest batch
              </Link>
            </Button>
          </ActionRow>
        </ResultCard>,
      );
    }

    if (order.status === "failed" || order.status === "cancelled") {
      return shell(
        <ResultCard
          tone="danger"
          icon={<XCircle aria-hidden className="size-7" />}
          eyebrow="Payment not completed"
          title="This payment did not go through"
          testId="payment-not-completed"
          outcome="failed"
        >
          <Lead>
            Nothing was charged and no stock was reserved for {orderSummaryLine(order)}. Return to
            the harvest batch to start checkout again.
          </Lead>
          <OrderReceipt data={resource.data} />
          <ActionRow>
            <Button asChild className="rounded-full">
              <Link href={`/batches/${order.batchId}`}>
                <ArrowLeft aria-hidden />
                Back to harvest batch
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href={myOrdersHref}>
                <ShoppingBag aria-hidden />
                View my orders
              </Link>
            </Button>
          </ActionRow>
        </ResultCard>,
      );
    }

    // Pending / unpaid: the callback has not settled the order yet.
    return shell(
      <ResultCard
        tone="info"
        icon={<Clock3 aria-hidden className="size-7" />}
        eyebrow="Awaiting confirmation"
        title="We're still confirming your payment"
        testId="payment-pending"
        outcome="pending"
      >
        <Lead>
          Order{" "}
          <span className="font-mono text-[0.82rem] break-all text-brand-forest">
            {order.tranId}
          </span>{" "}
          is still pending and unpaid. We only confirm an order after SSLCommerz validates the
          payment on our server, so no stock has been reserved yet. Check again in a moment.
        </Lead>
        <OrderReceipt data={resource.data} />
        <ActionRow>
          <Button type="button" onClick={resource.reload} className="rounded-full">
            <RefreshCw aria-hidden />
            Check again
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link href={myOrdersHref}>
              <ShoppingBag aria-hidden />
              View my orders
            </Link>
          </Button>
          <Button asChild variant="ghost" className="rounded-full">
            <Link href={`/batches/${order.batchId}`}>Back to harvest batch</Link>
          </Button>
        </ActionRow>
      </ResultCard>,
    );
  }

  // ---- Fail / cancel routes ------------------------------------------------
  const kind = isCancel ? "cancel" : "fail";
  const fallbackCopy = REASON_COPY[kind][reason] ?? REASON_COPY[kind].default;
  const FallbackIcon =
    fallbackCopy.tone === "danger"
      ? XCircle
      : fallbackCopy.tone === "warning"
        ? CircleAlert
        : Clock3;

  if (!tranId) {
    return shell(
      <ResultCard
        tone={fallbackCopy.tone}
        icon={<FallbackIcon aria-hidden className="size-7" />}
        eyebrow={fallbackCopy.eyebrow}
        title={fallbackCopy.title}
        testId={isCancel ? "payment-cancelled" : "payment-failed"}
        outcome={reason || "default"}
      >
        <Lead>{fallbackCopy.body}</Lead>
        <ActionRow>
          <Button asChild className="rounded-full">
            <Link href="/batches">
              <ArrowLeft aria-hidden />
              Browse harvests
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link href={user ? myOrdersHref : loginHref}>
              <ShoppingBag aria-hidden />
              {user ? "View my orders" : "Sign in to view orders"}
            </Link>
          </Button>
        </ActionRow>
      </ResultCard>,
    );
  }

  if (authLoading) return <PaymentResultSkeleton />;

  // Not signed in: never claim an order is unpaid without checking — show the
  // clear "nothing was charged" outcome plus a sign-in path for exact status.
  if (!user || !token) {
    const title = isCancel
      ? "Checkout cancelled — nothing was charged"
      : "Payment failed — nothing was charged";
    return shell(
      <ResultCard
        tone={isCancel ? "warning" : "danger"}
        icon={<XCircle aria-hidden className="size-7" />}
        eyebrow={isCancel ? "Checkout cancelled" : "Payment failed"}
        title={title}
        testId={isCancel ? "payment-cancelled" : "payment-failed"}
        outcome="guest"
      >
        <Lead>
          This checkout did not complete, so nothing was charged and no stock was reserved. Sign
          in with the buyer account to confirm the exact status of this order.
        </Lead>
        <ActionRow>
          <Button asChild className="rounded-full">
            <Link href={loginHref}>Sign in to view this order</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/batches">Browse harvests</Link>
          </Button>
        </ActionRow>
      </ResultCard>,
    );
  }

  if (resource.loading) return <PaymentResultSkeleton />;

  if (resource.error || !resource.data) {
    const notFound = resource.errorStatus === 404;
    return shell(
      <ResultCard
        tone={notFound ? "warning" : "danger"}
        icon={notFound ? <CircleAlert aria-hidden className="size-7" /> : <ShieldAlert aria-hidden className="size-7" />}
        eyebrow={isCancel ? "Checkout cancelled" : "Payment failed"}
        title={notFound ? "We couldn't find that order" : "We couldn't load this payment"}
        testId={isCancel ? "payment-cancelled" : "payment-failed"}
        outcome={notFound ? "not_found" : "error"}
      >
        <Lead>
          {notFound
            ? "No order with this transaction ID belongs to your account, so nothing was charged to this account for it."
            : (resource.error ?? "Something went wrong while loading this payment.")}
        </Lead>
        <ActionRow>
          {!notFound && (
            <Button type="button" onClick={resource.reload} className="rounded-full">
              <RefreshCw aria-hidden />
              Try again
            </Button>
          )}
          <Button asChild variant="outline" className="rounded-full">
            <Link href={myOrdersHref}>
              <ShoppingBag aria-hidden />
              View my orders
            </Link>
          </Button>
          <Button asChild variant="ghost" className="rounded-full">
            <Link href="/batches">Browse harvests</Link>
          </Button>
        </ActionRow>
      </ResultCard>,
    );
  }

  const { order, payment } = resource.data;
  const isPaidActive =
    order.paymentStatus === "paid" &&
    (order.status === "confirmed" ||
      order.status === "dispatched" ||
      order.status === "delivered");

  if (isPaidActive) {
    return shell(
      <ResultCard
        tone="success"
        icon={<CheckCircle2 aria-hidden className="size-7" />}
        eyebrow="Payment confirmed"
        title="This order is already paid"
        testId="payment-already-paid"
        outcome="already_paid"
      >
        <Lead>
          No failure was recorded for this order — {orderSummaryLine(order)} is confirmed and paid,
          so nothing was cancelled or charged twice. If you saw a failure message, it belonged to a
          different payment attempt.
        </Lead>
        <OrderReceipt data={resource.data} />
        <ActionRow>
          <Button asChild className="rounded-full">
            <Link href={myOrdersHref}>
              <ShoppingBag aria-hidden />
              View my orders
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link href={`/batches/${order.batchId}`}>Back to harvest batch</Link>
          </Button>
        </ActionRow>
      </ResultCard>,
    );
  }

  if (order.paymentStatus === "refund_pending") {
    return shell(
      <ResultCard
        tone="warning"
        icon={<Package aria-hidden className="size-7" />}
        eyebrow="Sold out · refund pending"
        title="Sold out, refund pending"
        testId="payment-sold-out"
        outcome="refund_pending"
      >
        <Lead>
          This harvest batch sold out before your payment could be confirmed, so the kilograms
          could not be reserved. Your payment of{" "}
          <strong className="font-semibold text-brand-forest">
            {formatBdt(order.totalAmount)}
          </strong>{" "}
          was received and is marked for refund. Your order is cancelled and no stock was deducted
          for it.
        </Lead>
        <OrderReceipt data={resource.data} />
        <ActionRow>
          <Button asChild className="rounded-full">
            <Link href={myOrdersHref}>
              <ShoppingBag aria-hidden />
              View my orders
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link href={`/batches/${order.batchId}`}>Back to harvest batch</Link>
          </Button>
        </ActionRow>
      </ResultCard>,
    );
  }

  if (order.status === "failed") {
    const title = isCancel
      ? "Checkout cancelled — nothing was charged"
      : "Payment failed — nothing was charged";
    return shell(
      <ResultCard
        tone={isCancel ? "warning" : "danger"}
        icon={<XCircle aria-hidden className="size-7" />}
        eyebrow={fallbackCopy.eyebrow}
        title={title}
        testId={isCancel ? "payment-cancelled" : "payment-failed"}
        outcome="failed"
      >
        <Lead>
          {isCancel
            ? `The SSLCommerz checkout was cancelled before payment completed, so nothing was charged and no stock was reserved for ${orderSummaryLine(order)}.`
            : `The payment was not completed, so nothing was charged and no stock was reserved for ${orderSummaryLine(order)}.`}{" "}
          Your order is marked failed — you can return to the harvest batch and start a new
          pre-order.
        </Lead>
        <OrderReceipt data={resource.data} />
        <ActionRow>
          <Button asChild className="rounded-full">
            <Link href={`/batches/${order.batchId}`}>
              <ArrowLeft aria-hidden />
              Back to harvest batch
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link href={myOrdersHref}>
              <ShoppingBag aria-hidden />
              View my orders
            </Link>
          </Button>
          <Button asChild variant="ghost" className="rounded-full">
            <Link href="/batches">Browse harvests</Link>
          </Button>
        </ActionRow>
      </ResultCard>,
    );
  }

  if (order.status === "cancelled") {
    return shell(
      <ResultCard
        tone="warning"
        icon={<XCircle aria-hidden className="size-7" />}
        eyebrow={isCancel ? "Checkout cancelled" : "Payment not completed"}
        title="This order was cancelled — nothing was charged"
        testId={isCancel ? "payment-cancelled" : "payment-failed"}
        outcome="cancelled"
      >
        <Lead>
          The order is cancelled and unpaid, so nothing was charged and no stock was reserved for{" "}
          {orderSummaryLine(order)}. Return to the harvest batch to start a new pre-order.
        </Lead>
        <OrderReceipt data={resource.data} />
        <ActionRow>
          <Button asChild className="rounded-full">
            <Link href={`/batches/${order.batchId}`}>
              <ArrowLeft aria-hidden />
              Back to harvest batch
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link href={myOrdersHref}>View my orders</Link>
          </Button>
        </ActionRow>
      </ResultCard>,
    );
  }

  // Still pending / unpaid (e.g. verification could not reach SSLCommerz).
  const pendingCopy =
    reason === "verification_unavailable"
      ? {
          tone: "warning" as Tone,
          eyebrow: "Payment not verified yet",
          title: "We couldn't verify this payment yet",
          body: `SSLCommerz could not be reached to validate this payment, so no stock was reserved and your order of ${orderSummaryLine(order)} is still pending and unpaid. Check My Orders in a moment — if the payment genuinely completed it will be confirmed automatically.`,
        }
      : reason === "verification_failed" || reason === "invalid_callback"
        ? {
            tone: "danger" as Tone,
            eyebrow: "Payment not verified",
            title: "Payment could not be verified — nothing was charged",
            body: `SSLCommerz did not validate this payment, so nothing was charged, your order was not confirmed and no stock was reserved. The order of ${orderSummaryLine(order)} stays pending and unpaid — return to the harvest batch to try checkout again.`,
          }
        : {
            tone: isCancel ? ("warning" as Tone) : ("danger" as Tone),
            eyebrow: isCancel ? "Checkout cancelled" : "Payment not completed",
            title: isCancel
              ? "Checkout cancelled — nothing was charged"
              : "Payment not completed — nothing was charged",
            body: `The payment was not completed, so nothing was charged and no stock was reserved. Your order of ${orderSummaryLine(order)} is still pending and unpaid — you can try checkout again from the harvest batch.`,
          };
  const PendingIcon = pendingCopy.tone === "warning" ? Clock3 : XCircle;

  return shell(
    <ResultCard
      tone={pendingCopy.tone}
      icon={<PendingIcon aria-hidden className="size-7" />}
      eyebrow={pendingCopy.eyebrow}
      title={pendingCopy.title}
      testId={isCancel ? "payment-cancelled" : "payment-failed"}
      outcome="pending_unpaid"
    >
      <Lead>{pendingCopy.body}</Lead>
      <OrderReceipt data={resource.data} />
      <ActionRow>
        <Button asChild className="rounded-full">
          <Link href={`/batches/${order.batchId}`}>
            <ArrowLeft aria-hidden />
            Back to harvest batch
          </Link>
        </Button>
        <Button asChild variant="outline" className="rounded-full">
          <Link href={myOrdersHref}>
            <ShoppingBag aria-hidden />
            View my orders
          </Link>
        </Button>
        <Button asChild variant="ghost" className="rounded-full">
          <Link href="/batches">Browse harvests</Link>
        </Button>
      </ActionRow>
      {payment && (
        <p className="text-center text-[0.75rem] text-brand-muted">
          Valid payment record on file for transaction{" "}
          <span className="font-mono break-all">{payment.tranId}</span>.
        </p>
      )}
    </ResultCard>,
  );
}
