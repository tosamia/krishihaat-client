"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { Layers, Search } from "lucide-react";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/dashboard/states";
import { BatchStatusBadge } from "@/components/dashboard/status-badge";
import { MobileList, TableWrap, Td, Th } from "@/components/dashboard/table-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useResource } from "@/hooks/use-resource";
import { getAdminBatches } from "@/lib/api/dashboard";
import { resolveBatchImage } from "@/lib/crop-images";
import { formatBdt, formatHarvestDate, formatKg } from "@/lib/format";
import { CROP_CATEGORIES, type Batch } from "@/types/api";
import { cn } from "@/lib/utils";

const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
] as const;

const SELECT_CLASS =
  "h-11 w-full cursor-pointer rounded-xl border border-brand-line-strong bg-white px-3.5 text-sm text-brand-forest outline-none focus-visible:border-brand-leaf focus-visible:ring-3 focus-visible:ring-brand-leaf/25 sm:w-52";

function BatchThumb({ batch }: { batch: Batch }) {
  return (
    <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-brand-line bg-brand-cream-deep">
      <Image
        src={resolveBatchImage(batch)}
        alt={`${batch.cropName} harvest`}
        fill
        unoptimized
        sizes="48px"
        className="object-cover"
      />
    </div>
  );
}

export default function AdminBatchesPage() {
  const { token } = useAuth();
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const loadBatches = useCallback(
    (signal: AbortSignal) =>
      getAdminBatches(
        token ?? "",
        {
          ...(status ? { status } : {}),
          ...(category ? { category } : {}),
          ...(search ? { search } : {}),
        },
        signal,
      ),
    [token, status, category, search],
  );
  const { data, error, loading, reload } = useResource(
    token ? `admin-batches:${status || "all"}:${category || "all"}:${search || "none"}` : null,
    loadBatches,
  );

  if (!token) return null;

  const batches = data?.batches ?? [];
  const hasFilters = status !== "" || category !== "" || search !== "";
  const activeStatus = STATUS_FILTERS.find((filter) => filter.value === status);

  const clearFilters = () => {
    setStatus("");
    setCategory("");
    setSearchInput("");
    setSearch("");
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow">All Batches</span>
        <h1 className="mt-1.5 font-display text-3xl font-semibold text-brand-forest sm:text-4xl">
          Every harvest on KrishiHaat
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-muted">
          Read-only oversight of all harvest batches across every verified operator, including sold
          out, dispatched, delivered and cancelled harvests.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter batches by status">
        {STATUS_FILTERS.map((filter) => {
          const isActive = status === filter.value;
          return (
            <button
              key={filter.value || "all"}
              type="button"
              data-testid={`admin-batch-filter-${filter.value || "all"}`}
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

      <div className="flex flex-col gap-3 rounded-[1.5rem] border border-brand-line bg-white p-4 shadow-soft sm:flex-row sm:flex-wrap sm:items-center">
        <form
          className="flex flex-1 gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(searchInput.trim());
          }}
        >
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-brand-muted"
              aria-hidden
            />
            <Input
              id="admin-batch-search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search batch title, crop or operator email"
              className="pl-10"
              aria-label="Search batches"
            />
          </div>
          <Button type="submit" variant="outline" className="rounded-xl">
            Search
          </Button>
        </form>
        <div>
          <label htmlFor="admin-batch-category" className="sr-only">
            Filter by crop category
          </label>
          <select
            id="admin-batch-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">All categories</option>
            {CROP_CATEGORIES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        {hasFilters && (
          <Button type="button" variant="ghost" className="rounded-full" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
      </div>

      {!loading && !error && data && (
        <p className="text-xs font-semibold tracking-wide text-brand-muted" data-testid="admin-batches-count">
          {data.total} {data.total === 1 ? "batch" : "batches"}
          {status ? ` marked ${activeStatus?.label ?? status}` : ""}
          {category ? ` in ${category}` : ""}
          {search ? ` matching “${search}”` : ""}
        </p>
      )}

      {error && <ErrorState message={error} onRetry={reload} />}

      {loading && <TableSkeleton rows={5} />}

      {!loading && !error && batches.length === 0 && (
        <EmptyState
          icon={Layers}
          title={hasFilters ? "No batches match these filters" : "No harvest batches yet"}
          description={
            hasFilters
              ? "Try another status, category or search term, or clear the filters to see every batch."
              : "When operators publish harvests, every batch will be listed here for read-only oversight."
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

      {!loading && !error && batches.length > 0 && (
        <>
          <TableWrap label="All harvest batches" minWidth="min-w-[74rem]">
            <thead>
              <tr>
                <Th>Batch</Th>
                <Th>Operator</Th>
                <Th>District</Th>
                <Th>Harvest date</Th>
                <Th>Sold / Total</Th>
                <Th className="text-right">Price per kg</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-line">
              {batches.map((batch) => (
                <tr key={batch.id} data-testid="admin-batch-row" className="transition-colors hover:bg-brand-cream/60">
                  <Td>
                    <div className="flex items-center gap-3">
                      <BatchThumb batch={batch} />
                      <div className="min-w-0">
                        <p className="max-w-[15rem] truncate font-semibold text-brand-forest">{batch.title}</p>
                        <p className="mt-0.5 text-xs text-brand-muted">
                          {batch.cropName} · {batch.category}
                        </p>
                      </div>
                    </div>
                  </Td>
                  <Td>
                    <div className="flex items-center gap-2.5">
                      <UserAvatar name={batch.operatorName} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-brand-forest">{batch.farmName || batch.operatorName}</p>
                        <p className="max-w-[12rem] truncate text-xs text-brand-muted">{batch.operatorEmail}</p>
                      </div>
                    </div>
                  </Td>
                  <Td className="whitespace-nowrap">{batch.district}</Td>
                  <Td className="whitespace-nowrap">{formatHarvestDate(batch.harvestDate)}</Td>
                  <Td className="whitespace-nowrap">
                    <span className="font-semibold">{formatKg(batch.soldKg)}</span>
                    <span className="text-brand-muted"> / {formatKg(batch.totalKg)}</span>
                  </Td>
                  <Td className="text-right font-semibold whitespace-nowrap">{formatBdt(batch.pricePerKg)}</Td>
                  <Td>
                    <BatchStatusBadge status={batch.status} />
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>

          <MobileList>
            {batches.map((batch) => (
              <article
                key={batch.id}
                data-testid="admin-batch-card"
                className="rounded-[1.5rem] border border-brand-line bg-white p-4 shadow-soft"
              >
                <div className="flex items-start gap-3">
                  <BatchThumb batch={batch} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-brand-forest">{batch.title}</p>
                    <p className="mt-0.5 text-xs text-brand-muted">
                      {batch.cropName} · {batch.category}
                    </p>
                  </div>
                  <BatchStatusBadge status={batch.status} />
                </div>
                <div className="mt-4 flex items-center gap-2.5 rounded-2xl bg-brand-cream/80 p-3">
                  <UserAvatar name={batch.operatorName} size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-brand-forest">{batch.farmName || batch.operatorName}</p>
                    <p className="truncate text-[0.68rem] text-brand-muted">{batch.operatorEmail}</p>
                  </div>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                  <div>
                    <dt className="text-[0.68rem] font-semibold tracking-wide text-brand-muted uppercase">District</dt>
                    <dd className="mt-0.5 text-brand-forest">{batch.district}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.68rem] font-semibold tracking-wide text-brand-muted uppercase">Harvest date</dt>
                    <dd className="mt-0.5 text-brand-forest">{formatHarvestDate(batch.harvestDate)}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.68rem] font-semibold tracking-wide text-brand-muted uppercase">Sold / Total</dt>
                    <dd className="mt-0.5 text-brand-forest">
                      {formatKg(batch.soldKg)} / {formatKg(batch.totalKg)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[0.68rem] font-semibold tracking-wide text-brand-muted uppercase">Price per kg</dt>
                    <dd className="mt-0.5 font-semibold text-brand-forest">{formatBdt(batch.pricePerKg)}</dd>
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
