"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  Mail,
  MapPin,
  PackageCheck,
  RefreshCw,
  Scale,
  ShieldCheck,
  Sprout,
  Truck,
  Warehouse,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/shared/container";
import { CheckoutPanel } from "@/components/checkout/checkout-panel";
import { ApiClientError } from "@/lib/api/client";
import { getBatch } from "@/lib/api/batches";
import { resolveBatchImage } from "@/lib/crop-images";
import { formatBdt, formatHarvestDate, formatKg } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Batch, Order } from "@/types/api";
import { PreOrderForm } from "./pre-order-form";

type FetchResult =
  | { id: string; status: "ready"; batch: Batch; now: number }
  | { id: string; status: "not-found" }
  | { id: string; status: "error"; message: string };

const STATUS_COPY: Record<Batch["status"], string> = {
  open: "Open for pre-order",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function harvestCountdown(harvestDate: string, now: number): string {
  const target = new Date(harvestDate).getTime();
  if (Number.isNaN(target)) return "Harvest date to be announced";
  const diff = target - now;
  if (diff <= 0) return "Harvest date has passed";
  const days = Math.ceil(diff / 86_400_000);
  if (days === 1) return "Harvests tomorrow";
  return `Harvests in ${days} days`;
}

/**
 * Public batch detail page with live inventory, operator summary and the
 * pre-order flow. All time-sensitive checks use a timestamp captured when the
 * batch response arrives, so render stays deterministic.
 */
export function BatchDetail() {
  const params = useParams<{ id: string }>();
  const rawId = params?.id;
  const id = typeof rawId === "string" ? rawId : "";

  const [result, setResult] = useState<FetchResult | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const [createdOrder, setCreatedOrder] = useState<{
    batchId: string;
    order: Order;
    paymentError: string | null;
  } | null>(null);
  const purchaseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!id) return;
    const controller = new AbortController();

    getBatch(id, controller.signal)
      .then((batch) => {
        if (!controller.signal.aborted) {
          setResult({ id, status: "ready", batch, now: Date.now() });
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        // Keep an already-loaded batch on screen when a background refresh fails.
        setResult((previous) => {
          if (previous && previous.id === id && previous.status === "ready") return previous;
          if (error instanceof ApiClientError && error.status === 404) {
            return { id, status: "not-found" };
          }
          const message =
            error instanceof Error && error.message
              ? error.message
              : "We could not load this harvest batch right now.";
          return { id, status: "error", message };
        });
      });

    return () => controller.abort();
  }, [id, reloadToken]);

  const refreshBatch = useCallback(() => setReloadToken((value) => value + 1), []);

  const handleCreated = useCallback(
    (order: Order, paymentError?: string | null) => {
      if (!id) return;
      setCreatedOrder({ batchId: id, order, paymentError: paymentError ?? null });
      window.setTimeout(() => {
        purchaseRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    },
    [id],
  );

  // ---- Not found -----------------------------------------------------------
  if (!id || (result && result.id === id && result.status === "not-found")) {
    return (
      <div className="flex flex-1 items-center justify-center py-20 sm:py-28">
        <Container className="flex justify-center">
          <div
            data-testid="batch-not-found"
            className="w-full max-w-lg rounded-[2rem] border border-brand-line bg-white p-8 text-center shadow-card sm:p-10"
          >
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-gold-soft text-brand-forest">
              <Sprout aria-hidden className="size-7" />
            </span>
            <p className="mt-6 text-[0.68rem] font-semibold tracking-[0.18em] text-brand-leaf-deep uppercase">
              Harvest not found
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-brand-forest">
              This harvest isn&rsquo;t in the field
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-brand-muted">
              The harvest batch you are looking for may have been removed, or the link is
              incomplete. Explore the open harvests to find something fresh.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button asChild className="rounded-full">
                <Link href="/batches">
                  <ArrowLeft aria-hidden />
                  Browse harvests
                </Link>
              </Button>
              <Button asChild variant="outline" className="rounded-full">
                <Link href="/">Back to home</Link>
              </Button>
            </div>
          </div>
        </Container>
      </div>
    );
  }

  // ---- Loading (first load or switching to another batch) ------------------
  if (!result || result.id !== id) {
    return (
      <div className="py-16 sm:py-24" aria-busy="true" aria-label="Loading harvest batch">
        <Container className="flex justify-center">
          <div className="w-full max-w-md rounded-[2rem] border border-brand-line bg-white p-8 text-center shadow-card">
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand-leaf-soft text-brand-forest">
              <Sprout aria-hidden className="size-6 animate-pulse" />
            </span>
            <p className="mt-4 text-sm font-medium text-brand-muted">Loading harvest details…</p>
          </div>
        </Container>
      </div>
    );
  }

  // ---- Error ---------------------------------------------------------------
  if (result.status === "error") {
    return (
      <div className="flex flex-1 items-center justify-center py-20 sm:py-28">
        <Container className="flex justify-center">
          <div
            data-testid="batch-error"
            className="w-full max-w-lg rounded-[2rem] border border-brand-line bg-white p-8 text-center shadow-card sm:p-10"
          >
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-gold-soft text-brand-forest">
              <Sprout aria-hidden className="size-7" />
            </span>
            <p className="mt-6 text-[0.68rem] font-semibold tracking-[0.18em] text-brand-leaf-deep uppercase">
              A small snag in the field
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-brand-forest">
              We couldn&rsquo;t load this harvest
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-brand-muted">{result.message}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button type="button" onClick={refreshBatch} className="rounded-full">
                <RefreshCw aria-hidden />
                Try again
              </Button>
              <Button asChild variant="outline" className="rounded-full">
                <Link href="/batches">Browse harvests</Link>
              </Button>
            </div>
          </div>
        </Container>
      </div>
    );
  }

  // Anything other than a ready result was handled above.
  if (result.status !== "ready") return null;

  const { batch, now } = result;
  const activeOrder = createdOrder?.batchId === id ? createdOrder.order : null;
  const soldOut = batch.isSoldOut || batch.availableKg <= 0;
  const harvestPassed = new Date(batch.harvestDate).getTime() <= now;
  const soldPercent = Math.min(
    100,
    Math.max(0, Math.round((batch.soldKg / Math.max(1, batch.totalKg)) * 100)),
  );
  const availablePercent = Math.min(
    100,
    Math.max(0, Math.round((batch.availableKg / Math.max(1, batch.totalKg)) * 100)),
  );
  const image = resolveBatchImage(batch);
  const farmLabel = batch.farmName || batch.operatorName || "Verified farmer group";
  const isClosed = batch.status !== "open" || soldOut || harvestPassed;

  const facts = [
    {
      label: "Price per kg",
      value: formatBdt(batch.pricePerKg),
      hint: "Locked for this batch",
      icon: Scale,
    },
    {
      label: "Harvest date",
      value: formatHarvestDate(batch.harvestDate),
      hint: harvestCountdown(batch.harvestDate, now),
      icon: CalendarDays,
    },
    {
      label: "Available now",
      value: soldOut ? "Sold out" : formatKg(batch.availableKg),
      hint: `of ${formatKg(batch.totalKg)} total harvest`,
      icon: Warehouse,
    },
    {
      label: "Minimum order",
      value: formatKg(batch.minOrderKg),
      hint: "Whole kilograms only",
      icon: PackageCheck,
    },
    {
      label: "Delivery charge",
      value: formatBdt(batch.deliveryCharge),
      hint: "Added once per order",
      icon: Truck,
    },
    {
      label: "Already claimed",
      value: formatKg(batch.soldKg),
      hint: `${soldPercent}% of the harvest`,
      icon: ClipboardList,
    },
  ];

  return (
    <div className="relative pb-20 sm:pb-24">
      <div
        aria-hidden
        className="hero-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[28rem] opacity-70"
      />
      <Container className="pt-8 sm:pt-10">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-brand-muted"
        >
          <Link href="/" className="rounded-sm transition-colors hover:text-brand-forest">
            Home
          </Link>
          <ChevronRight aria-hidden className="size-3.5 text-brand-line-strong" />
          <Link href="/batches" className="rounded-sm transition-colors hover:text-brand-forest">
            Harvest batches
          </Link>
          <ChevronRight aria-hidden className="size-3.5 text-brand-line-strong" />
          <span
            aria-current="page"
            className="max-w-[14rem] truncate text-brand-forest sm:max-w-xs"
          >
            {batch.title}
          </span>
        </nav>

        {/* Title block */}
        <header className="harvest-title mt-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="harvest">
              <Sprout aria-hidden />
              {batch.category}
            </Badge>
            {soldOut ? (
              <Badge className="bg-brand-clay text-white">Sold Out</Badge>
            ) : batch.status === "open" ? (
              <Badge className="bg-brand-leaf text-white">
                <span className="size-1.5 rounded-full bg-white/90" aria-hidden />
                Open for pre-order
              </Badge>
            ) : (
              <Badge className="bg-brand-forest-deep/85 text-brand-paper">
                {STATUS_COPY[batch.status]}
              </Badge>
            )}
            {harvestPassed && batch.status === "open" && !soldOut && (
              <Badge variant="outline">Harvest date passed</Badge>
            )}
          </div>

          <h1 className="mt-4 max-w-3xl font-display text-[2.1rem] leading-[1.06] font-semibold tracking-[-0.03em] text-brand-forest sm:text-[2.8rem] lg:text-[3.1rem]">
            {batch.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-brand-muted">
            <span className="inline-flex items-center gap-1.5">
              <MapPin aria-hidden className="size-4 text-brand-leaf-deep" />
              {batch.district}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sprout aria-hidden className="size-4 text-brand-leaf-deep" />
              {farmLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays aria-hidden className="size-4 text-brand-leaf-deep" />
              Harvest on {formatHarvestDate(batch.harvestDate)}
            </span>
          </div>
        </header>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-start lg:gap-10">
          {/* Left: photography, story, facts, inventory, operator */}
          <div className="min-w-0 space-y-6">
            <div className="relative overflow-hidden detail-photo rounded-[2rem] bg-brand-cream-deep shadow-lift">
              <div className="relative aspect-[5/4]">
                <Image
                  src={image}
                  alt={`${batch.title} — ${batch.cropName} from ${farmLabel}`}
                  fill
                  priority
                  sizes="(min-width: 1024px) 640px, 92vw"
                  className={cn("object-cover", soldOut && "saturate-[0.82]")}
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-brand-forest-deep/80 via-brand-forest-deep/10 to-transparent"
                />
                <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-3 text-brand-paper sm:inset-x-6 sm:bottom-5">
                  <div>
                    <p className="text-[0.64rem] font-semibold tracking-[0.16em] text-brand-gold uppercase">
                      {batch.cropName}
                    </p>
                    <p className="mt-1 font-display text-[1.35rem] leading-tight font-medium sm:text-[1.6rem]">
                      {farmLabel}
                    </p>
                  </div>
                  <span className="rounded-full border border-white/20 bg-brand-forest-deep/50 px-3.5 py-1.5 text-[0.72rem] font-semibold text-brand-paper backdrop-blur-sm">
                    {soldOut ? "Sold out" : `${formatKg(batch.availableKg)} available`}
                  </span>
                </div>
              </div>
            </div>

            <section className="rounded-[1.75rem] border border-brand-line bg-white p-6 shadow-soft">
              <h2 className="font-display text-[1.4rem] leading-tight font-semibold text-brand-forest">
                About this harvest
              </h2>
              {batch.description?.trim() ? (
                <p className="mt-3 text-[0.93rem] leading-[1.75] whitespace-pre-line text-brand-muted">
                  {batch.description}
                </p>
              ) : (
                <p className="mt-3 text-[0.93rem] leading-[1.75] text-brand-muted">
                  The farmer group has not added a longer description for this batch yet. You can
                  see the harvest date, farm details and live availability on this page before
                  pre-ordering.
                </p>
              )}
            </section>

            <section aria-labelledby="harvest-details-title">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2
                  id="harvest-details-title"
                  className="font-display text-[1.4rem] leading-tight font-semibold text-brand-forest"
                >
                  Harvest details
                </h2>
              </div>
              <dl className="grid gap-3 sm:grid-cols-2">
                {facts.map((fact) => (
                  <div
                    key={fact.label}
                    className="flex items-start gap-3 rounded-2xl border border-brand-line bg-white p-4 shadow-soft"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-leaf-soft text-brand-forest">
                      <fact.icon aria-hidden className="size-4.5" />
                    </span>
                    <div className="min-w-0">
                      <dt className="text-[0.64rem] font-semibold tracking-[0.14em] text-brand-muted uppercase">
                        {fact.label}
                      </dt>
                      <dd className="mt-0.5 font-display text-[1.15rem] leading-snug font-semibold text-brand-forest">
                        {fact.value}
                      </dd>
                      <dd className="text-[0.74rem] text-brand-muted">{fact.hint}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </section>

            <section
              aria-labelledby="inventory-title"
              className="rounded-[1.75rem] border border-brand-line bg-white p-6 shadow-soft"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2
                  id="inventory-title"
                  className="font-display text-[1.4rem] leading-tight font-semibold text-brand-forest"
                >
                  Live inventory
                </h2>
                <Badge variant={soldOut ? "outline" : "leaf"}>
                  {soldOut ? "Sold out" : `${soldPercent}% claimed`}
                </Badge>
              </div>

              <div className="mt-4 flex flex-wrap items-end justify-between gap-2 text-sm">
                <p className="text-brand-muted">
                  <strong className="font-semibold text-brand-forest">
                    {formatKg(batch.availableKg)}
                  </strong>{" "}
                  still available
                </p>
                <p className="text-brand-muted">
                  {formatKg(batch.soldKg)} claimed of {formatKg(batch.totalKg)}
                </p>
              </div>
              <div
                role="progressbar"
                data-testid="inventory-progress"
                aria-label={`${batch.title} live inventory`}
                aria-valuemin={0}
                aria-valuemax={batch.totalKg}
                aria-valuenow={batch.availableKg}
                aria-valuetext={`${formatKg(batch.availableKg)} of ${formatKg(batch.totalKg)} still available`}
                className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-brand-cream-deep"
              >
                <div
                  className={cn(
                    "h-full rounded-full transition-[width] duration-700",
                    soldOut ? "bg-brand-clay" : "bg-brand-leaf",
                  )}
                  style={{ width: `${soldOut ? 100 : availablePercent}%` }}
                />
              </div>
              <p className="mt-3 flex items-start gap-2 text-[0.78rem] leading-relaxed text-brand-muted">
                <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-leaf-deep" />
                Stock is reserved only after a validated payment. Placing a pre-order saves it as
                pending and unpaid; the kilograms are deducted atomically when payment succeeds, so
                a harvest is never oversold.
              </p>
            </section>

            <section
              aria-labelledby="operator-title"
              className="rounded-[1.75rem] border border-brand-line bg-white p-6 shadow-soft"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-forest font-display text-lg font-semibold text-brand-gold">
                    {farmLabel.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[0.64rem] font-semibold tracking-[0.15em] text-brand-leaf-deep uppercase">
                      Grown by verified farmer group
                    </p>
                    <h2
                      id="operator-title"
                      className="mt-1 font-display text-[1.4rem] leading-tight font-semibold text-brand-forest"
                    >
                      {farmLabel}
                    </h2>
                    <p className="mt-0.5 text-sm text-brand-muted">{batch.operatorName}</p>
                  </div>
                </div>
                <Badge variant="leaf">
                  <BadgeCheck aria-hidden />
                  Verified operator
                </Badge>
              </div>

              <dl className="mt-5 grid gap-2.5 text-sm sm:grid-cols-2">
                <div className="flex items-center gap-2.5 rounded-2xl border border-brand-line bg-brand-cream/60 px-3.5 py-2.5">
                  <MapPin aria-hidden className="size-4 shrink-0 text-brand-leaf-deep" />
                  <div className="min-w-0">
                    <dt className="text-[0.62rem] font-semibold tracking-[0.13em] text-brand-muted uppercase">
                      Farm district
                    </dt>
                    <dd className="truncate font-medium text-brand-forest">{batch.district}</dd>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 rounded-2xl border border-brand-line bg-brand-cream/60 px-3.5 py-2.5">
                  <Mail aria-hidden className="size-4 shrink-0 text-brand-leaf-deep" />
                  <div className="min-w-0">
                    <dt className="text-[0.62rem] font-semibold tracking-[0.13em] text-brand-muted uppercase">
                      Operator contact
                    </dt>
                    <dd className="truncate font-medium text-brand-forest">{batch.operatorEmail}</dd>
                  </div>
                </div>
              </dl>

              <p className="mt-4 text-[0.78rem] leading-relaxed text-brand-muted">
                Verified farmer groups are reviewed by KrishiHaat admins before they can publish
                harvest batches. This batch is for{" "}
                <strong className="font-semibold text-brand-forest">{batch.cropName}</strong> and
                is scheduled for harvest on {formatHarvestDate(batch.harvestDate)}.
              </p>
            </section>

            <div>
              <Button asChild variant="ghost" className="rounded-full">
                <Link href="/batches">
                  <ArrowLeft aria-hidden />
                  Back to all harvests
                </Link>
              </Button>
            </div>
          </div>

          {/* Right: pre-order or checkout hand-off */}
          <div ref={purchaseRef} className="order-column scroll-mt-28 lg:sticky lg:top-24">
            {activeOrder ? (
              <CheckoutPanel
                key={activeOrder.id}
                order={activeOrder}
                initialPaymentError={createdOrder?.paymentError ?? null}
                onNeedsRefresh={refreshBatch}
                onStartAnother={() => {
                  setCreatedOrder(null);
                  refreshBatch();
                }}
              />
            ) : (
              <PreOrderForm
                batch={batch}
                now={now}
                onCreated={handleCreated}
                onBatchStale={refreshBatch}
              />
            )}
            {!isClosed && !activeOrder && (
              <p className="mt-4 px-2 text-center text-[0.76rem] leading-relaxed text-brand-muted">
                Harvest on{" "}
                <strong className="font-semibold text-brand-forest">
                  {formatHarvestDate(batch.harvestDate)}
                </strong>{" "}
                · {harvestCountdown(batch.harvestDate, now)}
              </p>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
}
