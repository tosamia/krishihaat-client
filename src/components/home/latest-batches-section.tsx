"use client";

import { HarvestCounts } from "./harvest-counts";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, RefreshCw, Sprout } from "lucide-react";
import { BatchCard } from "@/components/batches/batch-card";
import { BatchGridSkeleton } from "@/components/batches/batch-card-skeleton";
import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { getLatestBatches } from "@/lib/api/batches";
import type { Batch } from "@/types/api";

type LatestResult =
  | { token: number; status: "ready"; batches: Batch[] }
  | { token: number; status: "error"; message: string };

/** Home dynamic section: the 6 latest open harvest batches with stock remaining. */
export function LatestBatchesSection() {
  const [result, setResult] = useState<LatestResult | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  // A result only belongs to the request that produced it; a new token means loading.
  const current = result && result.token === reloadToken ? result : null;

  useEffect(() => {
    const controller = new AbortController();

    getLatestBatches(6, controller.signal)
      .then((batches) => {
        if (!controller.signal.aborted) {
          setResult({ token: reloadToken, status: "ready", batches });
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          error instanceof Error && error.message
            ? error.message
            : "We could not load the latest harvests right now.";
        setResult({ token: reloadToken, status: "error", message });
      });

    return () => controller.abort();
  }, [reloadToken]);

  const retry = useCallback(() => setReloadToken((value) => value + 1), []);

  return (
    <section
      id="open-batches"
      aria-labelledby="open-batches-title"
      className="relative scroll-mt-24 py-16 sm:py-24"
    >
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Reveal className="min-w-0">
            <SectionHeading
              eyebrow="Open harvest batches"
              title={
                <span id="open-batches-title">Fresh on the <em>market.</em></span>
              }
              description="Explore the latest harvests available to pre-order."
            />
          </Reveal>
          <Reveal delay={0.1} className="shrink-0">
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/batches">
                View all batches
                <ArrowRight aria-hidden />
              </Link>
            </Button>
          </Reveal>
        </div>

        <div className="mt-10 lg:mt-12" aria-live="polite">
          {!current && (
            <div data-testid="latest-batches-loading" aria-busy="true">
              <BatchGridSkeleton count={6} />
            </div>
          )}

          {current?.status === "error" && (
            <div
              data-testid="latest-batches-error"
              className="rounded-[1.75rem] border border-brand-line bg-white p-8 text-center shadow-soft sm:p-12"
            >
              <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand-gold-soft text-brand-forest">
                <Sprout aria-hidden className="size-6" />
              </span>
              <h3 className="mt-4 font-display text-2xl font-semibold text-brand-forest">
                The field is briefly out of view
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-brand-muted">
                {current.message}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button type="button" onClick={retry} className="rounded-full">
                  <RefreshCw aria-hidden />
                  Try again
                </Button>
                <Button asChild variant="outline" className="rounded-full">
                  <Link href="/batches">Browse all batches</Link>
                </Button>
              </div>
            </div>
          )}

          {current?.status === "ready" && current.batches.length === 0 && (
            <div
              data-testid="latest-batches-empty"
              className="rounded-[1.75rem] border border-dashed border-brand-line-strong bg-white/70 p-8 text-center sm:p-12"
            >
              <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand-leaf-soft text-brand-forest">
                <Sprout aria-hidden className="size-6" />
              </span>
              <h3 className="mt-4 font-display text-2xl font-semibold text-brand-forest">
                New harvests are being sown
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-brand-muted">
                There are no open batches with stock right now. Check the full marketplace
                shortly, or create an account to be ready when the next harvest opens.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button asChild className="rounded-full">
                  <Link href="/batches">Browse all batches</Link>
                </Button>
                <Button asChild variant="outline" className="rounded-full">
                  <Link href="/register">Create an account</Link>
                </Button>
              </div>
            </div>
          )}

          {current?.status === "ready" && current.batches.length > 0 && (
            <div
              data-testid="latest-batches-grid"
              className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
            >
              {current.batches.map((batch, index) => (
                <Reveal key={batch.id} delay={Math.min(index, 5) * 0.06} className="h-full">
                  <BatchCard batch={batch} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
        {current?.status === "ready" && <HarvestCounts batches={current.batches} />}
      </Container>
    </section>
  );
}
