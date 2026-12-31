import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin, Sprout, Warehouse } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { resolveBatchImage } from "@/lib/crop-images";
import { formatBdt, formatHarvestDate, formatKg } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Batch } from "@/types/api";

interface BatchCardProps {
  batch: Batch;
  /** Slight priority hint for above-the-fold cards. */
  priority?: boolean;
  className?: string;
}

/**
 * Official marketplace card: equal height/width, photograph, title, crop,
 * district, harvest date, price/kg, available kg, farm name and View Details.
 */
export function BatchCard({ batch, priority = false, className }: BatchCardProps) {
  const image = resolveBatchImage(batch);
  const soldOut = batch.isSoldOut || batch.availableKg <= 0;
  const soldPercent = Math.min(
    100,
    Math.max(0, Math.round((batch.soldKg / Math.max(1, batch.totalKg)) * 100)),
  );
  const remainingPercent = soldOut ? 0 : Math.max(4, 100 - soldPercent);

  return (
    <article
      data-testid="batch-card"
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[1.9rem] border border-brand-line bg-white shadow-card transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:border-brand-leaf/40 hover:shadow-lift motion-reduce:transform-none",
        className,
      )}
    >
      <div className="relative m-2.5 mb-0 overflow-hidden rounded-[1.45rem] bg-brand-cream-deep">
        <div className="relative aspect-[16/10]">
          <Image
            src={image}
            alt={`${batch.title} — ${batch.cropName} from ${batch.farmName || "a verified farmer group"}`}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 46vw, 92vw"
            className={cn(
              "object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]",
              soldOut && "saturate-[0.82]",
            )}
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-brand-forest-deep/75 via-brand-forest-deep/5 to-brand-forest-deep/20"
          />

          <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
            <Badge
              variant="harvest"
              className="border border-white/25 bg-white/90 text-brand-forest shadow-soft backdrop-blur"
            >
              <Sprout aria-hidden />
              {batch.category}
            </Badge>
            {soldOut ? (
              <Badge className="bg-brand-clay text-white shadow-soft">Sold Out</Badge>
            ) : batch.status !== "open" ? (
              <Badge className="bg-brand-forest-deep/85 text-brand-cream capitalize shadow-soft">
                {batch.status}
              </Badge>
            ) : (
              <Badge className="bg-brand-leaf text-white shadow-soft">
                <span className="size-1.5 rounded-full bg-white/90" aria-hidden />
                Open
              </Badge>
            )}
          </div>

          <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-2 text-[0.72rem] font-semibold text-brand-cream">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-brand-forest-deep/45 px-3 py-1.5 backdrop-blur-sm">
              <MapPin aria-hidden className="size-3.5 text-brand-gold" />
              {batch.district}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-brand-forest-deep/45 px-3 py-1.5 backdrop-blur-sm">
              <CalendarDays aria-hidden className="size-3.5 text-brand-gold" />
              {formatHarvestDate(batch.harvestDate)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-5 pt-4 pb-5 sm:px-6 sm:pb-6">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.68rem] font-semibold tracking-[0.12em] text-brand-leaf-deep uppercase">
          <span>{batch.cropName}</span>
          <span aria-hidden className="size-1 rounded-full bg-brand-gold" />
          <span className="text-brand-muted normal-case tracking-normal">
            {batch.farmName || batch.operatorName || "Verified farmer group"}
          </span>
        </p>

        <h3 className="mt-2 line-clamp-2 min-h-[2.6rem] font-display text-[1.35rem] leading-[1.16] font-semibold tracking-[-0.02em] text-brand-forest">
          <Link
            href={`/batches/${batch.id}`}
            className="rounded-sm outline-none after:absolute after:inset-0 focus-visible:underline"
          >
            {batch.title}
          </Link>
        </h3>

        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-brand-line bg-brand-cream/60 px-3.5 py-2.5">
            <p className="text-[0.62rem] font-semibold tracking-[0.14em] text-brand-muted uppercase">
              Price per kg
            </p>
            <p className="mt-0.5 font-display text-[1.2rem] leading-none font-semibold text-brand-forest">
              {formatBdt(batch.pricePerKg)}
            </p>
          </div>
          <div className="rounded-2xl border border-brand-line bg-brand-cream/60 px-3.5 py-2.5">
            <p className="flex items-center gap-1 text-[0.62rem] font-semibold tracking-[0.14em] text-brand-muted uppercase">
              <Warehouse aria-hidden className="size-3" />
              Available
            </p>
            <p className="mt-0.5 font-display text-[1.2rem] leading-none font-semibold text-brand-forest">
              {formatKg(batch.availableKg)}
            </p>
          </div>
        </div>

        <div className="mt-3.5">
          <div className="flex items-center justify-between text-[0.7rem] font-medium text-brand-muted">
            <span>
              {soldOut ? "Fully claimed" : `${soldPercent}% claimed`}
            </span>
            <span>{formatKg(batch.totalKg)} harvest</span>
          </div>
          <div
            role="progressbar"
            aria-label={`${batch.title} availability`}
            aria-valuemin={0}
            aria-valuemax={batch.totalKg}
            aria-valuenow={batch.availableKg}
            className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-brand-cream-deep"
          >
            <div
              className={cn(
                "h-full rounded-full transition-[width] duration-700",
                soldOut ? "bg-brand-clay" : "bg-brand-leaf",
              )}
              style={{ width: `${soldOut ? 100 : remainingPercent}%` }}
            />
          </div>
        </div>

        <p className="mt-3 text-[0.76rem] text-brand-muted">
          Minimum order {formatKg(batch.minOrderKg)} · Delivery {formatBdt(batch.deliveryCharge)}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <span className="text-[0.72rem] font-medium text-brand-muted">
            {soldOut ? "Restocking soon" : `From ${batch.district}`}
          </span>
          <Button
            asChild
            variant={soldOut ? "outline" : "default"}
            size="sm"
            className="relative z-10 rounded-full px-4"
          >
            <Link href={`/batches/${batch.id}`}>
              View Details
              <ArrowUpRight aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
