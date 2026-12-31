"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  FilterX,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sprout,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Container } from "@/components/shared/container";
import { cn } from "@/lib/utils";
import { getBatches } from "@/lib/api/batches";
import { BANGLADESH_DISTRICTS } from "@/constants/districts";
import {
  BATCH_SORT_OPTIONS,
  CROP_CATEGORIES,
  type BatchListData,
  type BatchSort,
  type CropCategory,
} from "@/types/api";
import { BatchCard } from "./batch-card";
import { BatchGridSkeleton } from "./batch-card-skeleton";

const PAGE_SIZE = 9;
const DEFAULT_SORT: BatchSort = "harvest-soonest";
const SEARCH_DEBOUNCE_MS = 400;

interface ExplorerQuery {
  search: string;
  category: CropCategory | "";
  district: string;
  sort: BatchSort;
  page: number;
}

const SORT_VALUES = new Set<string>(BATCH_SORT_OPTIONS.map((option) => option.value));

/** Parses and sanitises URL search params into a typed marketplace query. */
function parseQuery(params: URLSearchParams): ExplorerQuery {
  const rawCategory = params.get("category") ?? "";
  const rawDistrict = params.get("district") ?? "";
  const rawSort = params.get("sort") ?? "";
  const rawPage = Number(params.get("page") ?? "1");

  return {
    search: (params.get("search") ?? "").trim(),
    category: (CROP_CATEGORIES as readonly string[]).includes(rawCategory)
      ? (rawCategory as CropCategory)
      : "",
    district: (BANGLADESH_DISTRICTS as readonly string[]).includes(rawDistrict) ? rawDistrict : "",
    sort: SORT_VALUES.has(rawSort) ? (rawSort as BatchSort) : DEFAULT_SORT,
    page: Number.isInteger(rawPage) && rawPage > 1 ? rawPage : 1,
  };
}

/** Builds a clean query string, omitting default values. */
function toSearchString(query: Partial<ExplorerQuery>): string {
  const params = new URLSearchParams();
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.category) params.set("category", query.category);
  if (query.district) params.set("district", query.district);
  if (query.sort && query.sort !== DEFAULT_SORT) params.set("sort", query.sort);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  return params.toString();
}

type FetchResult =
  | { key: string; status: "ready"; data: BatchListData }
  | { key: string; status: "error"; message: string };

function pageWindow(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((page) => pages.add(page));
  if (current >= total - 2) [total - 1, total - 2, total - 3].forEach((page) => pages.add(page));
  const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
  const result: (number | "ellipsis")[] = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1]! > 1) result.push("ellipsis");
    result.push(page);
  });
  return result;
}

const SELECT_CLASS =
  "h-11 w-full cursor-pointer appearance-none rounded-xl border border-brand-line-strong bg-white py-2 pr-9 pl-3.5 text-sm font-medium text-brand-forest shadow-[0_1px_2px_rgba(22,61,40,0.05)] transition-[border-color,box-shadow] outline-none hover:border-brand-leaf/60 focus-visible:border-brand-leaf focus-visible:ring-3 focus-visible:ring-brand-leaf/25";

/** Interactive marketplace: URL-driven server search, filters, sort and pagination. */
export function BatchesExplorer() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchParamsString = searchParams.toString();

  const query = useMemo(() => parseQuery(new URLSearchParams(searchParamsString)), [
    searchParamsString,
  ]);
  const { search, category, district, sort, page } = query;

  const [searchInput, setSearchInput] = useState(search);
  const [result, setResult] = useState<FetchResult | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  // A response is only valid for the exact query that requested it; otherwise we are loading.
  const requestKey = `${search}\u0000${category}\u0000${district}\u0000${sort}\u0000${page}\u0000${reloadToken}`;
  const current = result && result.key === requestKey ? result : null;
  const loading = current === null;
  const resultsTopRef = useRef<HTMLDivElement>(null);
  const lastPushedSearch = useRef(search);
  const skipNextScroll = useRef(true);

  // Keep the text field in sync when the URL changes from back/forward/clear.
  useEffect(() => {
    if (search !== lastPushedSearch.current) {
      lastPushedSearch.current = search;
      setSearchInput(search);
    }
  }, [search]);

  const applyQuery = useCallback(
    (updates: Partial<ExplorerQuery>, mode: "push" | "replace" = "push") => {
      const next = toSearchString({ ...query, ...updates });
      const target = next ? `${pathname}?${next}` : pathname;
      if (target === `${pathname}${searchParamsString ? `?${searchParamsString}` : ""}`) return;
      if (mode === "replace") {
        router.replace(target, { scroll: false });
      } else {
        router.push(target, { scroll: false });
      }
    },
    [pathname, query, router, searchParamsString],
  );

  // Debounced search: typing updates the URL (and resets page to 1).
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === search) return;
    const timer = window.setTimeout(() => {
      lastPushedSearch.current = trimmed;
      applyQuery({ search: trimmed, page: 1 }, "replace");
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [searchInput, search, applyQuery]);

  // Server request whenever the URL query changes.
  useEffect(() => {
    const controller = new AbortController();

    getBatches(
      {
        search,
        category,
        district,
        sort,
        page,
        limit: PAGE_SIZE,
      },
      controller.signal,
    )
      .then((data) => {
        if (!controller.signal.aborted) setResult({ key: requestKey, status: "ready", data });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          error instanceof Error && error.message
            ? error.message
            : "The marketplace could not be reached right now.";
        setResult({ key: requestKey, status: "error", message });
      });

    return () => controller.abort();
  }, [search, category, district, sort, page, reloadToken, requestKey]);

  // Scroll back to the results when the page number changes.
  useEffect(() => {
    if (skipNextScroll.current) {
      skipNextScroll.current = false;
      return;
    }
    resultsTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [page]);

  const hasActiveFilters = Boolean(search || category || district || sort !== DEFAULT_SORT);
  const clearFilters = () => {
    lastPushedSearch.current = "";
    setSearchInput("");
    router.replace(pathname, { scroll: false });
  };

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchInput.trim();
    lastPushedSearch.current = trimmed;
    applyQuery({ search: trimmed, page: 1 }, "replace");
  };

  const data = current?.status === "ready" ? current.data : null;
  const totalPages = data?.totalPages ?? 0;
  const firstItem = data && data.total > 0 ? (data.page - 1) * data.limit + 1 : 0;
  const lastItem = data ? Math.min(data.page * data.limit, data.total) : 0;

  return (
    <>
      {/* Page header */}
      <section className="relative isolate overflow-hidden border-b border-brand-line/70 bg-brand-cream-deep/50 pt-12 pb-10 sm:pt-16 sm:pb-12">
        <div
          aria-hidden
          className="field-dots pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]"
        />
        <Container className="relative">
          <span className="eyebrow">Harvest marketplace</span>
          <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-display text-[2.2rem] leading-[1.06] font-semibold tracking-[-0.03em] text-brand-forest sm:text-[2.9rem]">
                Harvests open for pre-order.
              </h1>
              <p className="mt-4 text-base leading-relaxed text-brand-muted sm:text-[1.05rem]">
                Search by harvest title or crop, filter by category and district, and compare
                price per kilogram, harvest date and remaining stock.
              </p>
            </div>
            <div className="flex items-center gap-2.5 rounded-2xl border border-brand-line bg-white/80 px-4 py-3 text-sm text-brand-muted shadow-soft">
              <span className="flex size-9 items-center justify-center rounded-xl bg-brand-leaf-soft text-brand-forest">
                <Sprout aria-hidden className="size-4.5" />
              </span>
              <span>
                <span className="block text-[0.66rem] font-semibold tracking-[0.14em] uppercase">
                  Verified farms only
                </span>
                <span className="block text-[0.82rem] font-medium text-brand-forest">
                  Every batch is admin-approved
                </span>
              </span>
            </div>
          </div>
        </Container>
      </section>

      <section className="relative py-10 sm:py-12" aria-label="Harvest batch results">
        <Container>
          {/* Filter bar */}
          <form
            onSubmit={submitSearch}
            role="search"
            aria-label="Search and filter harvest batches"
            className="rounded-[1.75rem] border border-brand-line bg-white p-4 shadow-card sm:p-5"
          >
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1.05fr_auto] xl:items-end">
              <div className="min-w-0">
                <label
                  htmlFor="batch-search"
                  className="mb-1.5 block text-[0.68rem] font-semibold tracking-[0.14em] text-brand-muted uppercase"
                >
                  Search harvests
                </label>
                <div className="relative">
                  <Search
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-brand-muted"
                  />
                  <Input
                    id="batch-search"
                    type="search"
                    inputMode="search"
                    autoComplete="off"
                    maxLength={120}
                    value={searchInput}
                    onChange={(event) => setSearchInput(event.target.value)}
                    placeholder="Search by harvest title or crop…"
                    className="pr-10 pl-10 [&::-webkit-search-cancel-button]:hidden"
                  />
                  {searchInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchInput("");
                        lastPushedSearch.current = "";
                        applyQuery({ search: "", page: 1 }, "replace");
                      }}
                      aria-label="Clear search"
                      className="absolute top-1/2 right-2.5 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-brand-muted transition-colors hover:bg-brand-leaf-soft hover:text-brand-forest"
                    >
                      <X aria-hidden className="size-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="batch-category"
                  className="mb-1.5 block text-[0.68rem] font-semibold tracking-[0.14em] text-brand-muted uppercase"
                >
                  Category
                </label>
                <div className="relative">
                  <select
                    id="batch-category"
                    value={category}
                    onChange={(event) =>
                      applyQuery({ category: event.target.value as CropCategory | "", page: 1 })
                    }
                    className={SELECT_CLASS}
                  >
                    <option value="">All categories</option>
                    {CROP_CATEGORIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon />
                </div>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="batch-district"
                  className="mb-1.5 block text-[0.68rem] font-semibold tracking-[0.14em] text-brand-muted uppercase"
                >
                  District
                </label>
                <div className="relative">
                  <select
                    id="batch-district"
                    value={district}
                    onChange={(event) => applyQuery({ district: event.target.value, page: 1 })}
                    className={SELECT_CLASS}
                  >
                    <option value="">All districts</option>
                    {BANGLADESH_DISTRICTS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon />
                </div>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="batch-sort"
                  className="mb-1.5 block text-[0.68rem] font-semibold tracking-[0.14em] text-brand-muted uppercase"
                >
                  Sort by
                </label>
                <div className="relative">
                  <select
                    id="batch-sort"
                    value={sort}
                    onChange={(event) =>
                      applyQuery({ sort: event.target.value as BatchSort, page: 1 })
                    }
                    className={SELECT_CLASS}
                  >
                    {BATCH_SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon />
                </div>
              </div>

              <div className="flex items-center gap-2 md:col-span-2 xl:col-span-1">
                <Button type="submit" className="h-11 flex-1 rounded-xl xl:flex-none">
                  <Search aria-hidden />
                  Search
                </Button>
                {hasActiveFilters && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={clearFilters}
                    className="h-11 rounded-xl px-4"
                    data-testid="clear-filters"
                  >
                    <FilterX aria-hidden />
                    <span className="hidden sm:inline">Clear</span>
                  </Button>
                )}
              </div>
            </div>
          </form>

          {/* Results summary */}
          <div
            ref={resultsTopRef}
            className="mt-7 flex min-h-8 scroll-mt-28 flex-wrap items-center justify-between gap-3"
            aria-live="polite"
          >
            <p className="flex items-center gap-2 text-sm text-brand-muted" data-testid="results-summary">
              <SlidersHorizontal aria-hidden className="size-4 text-brand-leaf-deep" />
              {data ? (
                data.total > 0 ? (
                  <span>
                    Showing{" "}
                    <strong className="font-semibold text-brand-forest">
                      {firstItem}–{lastItem}
                    </strong>{" "}
                    of{" "}
                    <strong className="font-semibold text-brand-forest">{data.total}</strong>{" "}
                    {data.total === 1 ? "harvest batch" : "harvest batches"}
                    {data.totalPages > 1 && (
                      <span className="text-brand-muted/80">
                        {" "}
                        · Page {data.page} of {data.totalPages}
                      </span>
                    )}
                  </span>
                ) : (
                  <span>No matching harvest batches</span>
                )
              ) : loading ? (
                <span>Fetching fresh harvests…</span>
              ) : (
                <span>Results unavailable</span>
              )}
            </p>
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-1.5" aria-label="Active filters">
                {search && (
                  <FilterChip label={`Search: “${search}”`} onRemove={() => {
                    lastPushedSearch.current = "";
                    setSearchInput("");
                    applyQuery({ search: "", page: 1 });
                  }} />
                )}
                {category && (
                  <FilterChip
                    label={category}
                    onRemove={() => applyQuery({ category: "", page: 1 })}
                  />
                )}
                {district && (
                  <FilterChip
                    label={district}
                    onRemove={() => applyQuery({ district: "", page: 1 })}
                  />
                )}
                {sort !== DEFAULT_SORT && (
                  <FilterChip
                    label={BATCH_SORT_OPTIONS.find((option) => option.value === sort)?.label ?? sort}
                    onRemove={() => applyQuery({ sort: DEFAULT_SORT, page: 1 })}
                  />
                )}
              </div>
            )}
          </div>

          {/* Results */}
          <div className="mt-5" aria-busy={loading}>
            {loading && (
              <div data-testid="batches-loading">
                <BatchGridSkeleton count={PAGE_SIZE} />
              </div>
            )}

            {current?.status === "error" && (
              <div
                data-testid="batches-error"
                className="rounded-[1.75rem] border border-brand-line bg-white p-8 text-center shadow-soft sm:p-12"
              >
                <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand-gold-soft text-brand-forest">
                  <Sprout aria-hidden className="size-6" />
                </span>
                <h2 className="mt-4 font-display text-2xl font-semibold text-brand-forest">
                  We couldn&rsquo;t load the harvests
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-brand-muted">
                  {current.message}
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Button
                    type="button"
                    onClick={() => setReloadToken((value) => value + 1)}
                    className="rounded-full"
                  >
                    <RefreshCw aria-hidden />
                    Try again
                  </Button>
                  <Button asChild variant="outline" className="rounded-full">
                    <Link href="/">Back to home</Link>
                  </Button>
                </div>
              </div>
            )}

            {current?.status === "ready" && current.data.batches.length === 0 && (
              <div
                data-testid="batches-empty"
                className="rounded-[1.75rem] border border-dashed border-brand-line-strong bg-white/70 p-8 text-center sm:p-12"
              >
                <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand-leaf-soft text-brand-forest">
                  <Sprout aria-hidden className="size-6" />
                </span>
                <h2 className="mt-4 font-display text-2xl font-semibold text-brand-forest">
                  No harvests match these filters
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-brand-muted">
                  {hasActiveFilters
                    ? "Try a different crop, district or spelling — or clear the filters to see every open batch."
                    : "There are no open harvest batches listed right now. New harvests are added regularly, so please check back soon."}
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  {hasActiveFilters ? (
                    <Button type="button" onClick={clearFilters} className="rounded-full">
                      <FilterX aria-hidden />
                      Clear all filters
                    </Button>
                  ) : (
                    <Button asChild className="rounded-full">
                      <Link href="/register">Create an account</Link>
                    </Button>
                  )}
                  {page > 1 && totalPages > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-full"
                      onClick={() => applyQuery({ page: 1 })}
                    >
                      Go to page 1
                    </Button>
                  )}
                  <Button asChild variant="outline" className="rounded-full">
                    <Link href="/">Back to home</Link>
                  </Button>
                </div>
              </div>
            )}

            {current?.status === "ready" && current.data.batches.length > 0 && (
              <>
                <div
                  data-testid="batches-grid"
                  className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
                >
                  {current.data.batches.map((batch, index) => (
                    <BatchCard key={batch.id} batch={batch} priority={index < 3} />
                  ))}
                </div>

                {current.data.totalPages > 1 && (
                  <Pagination
                    currentPage={current.data.page}
                    totalPages={current.data.totalPages}
                    onPageChange={(nextPage) => {
                      applyQuery({ page: nextPage });
                    }}
                  />
                )}
              </>
            )}
          </div>
        </Container>
      </section>
    </>
  );
}

function ChevronDownIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-brand-muted"
    >
      <path d="M5 7.5 10 12.5 15 7.5" />
    </svg>
  );
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-leaf/30 bg-brand-leaf-soft/70 py-1 pr-1 pl-3 text-xs font-semibold text-brand-forest">
      <span className="max-w-[14rem] truncate">{label}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove filter ${label}`}
        className="flex size-5 cursor-pointer items-center justify-center rounded-full text-brand-leaf-deep transition-colors hover:bg-brand-leaf hover:text-white"
      >
        <X aria-hidden className="size-3" />
      </button>
    </span>
  );
}

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  const items = pageWindow(currentPage, totalPages);

  return (
    <nav
      aria-label="Harvest batches pagination"
      data-testid="pagination"
      className="mt-10 flex flex-col items-center justify-between gap-4 rounded-[1.5rem] border border-brand-line bg-white/80 px-4 py-4 shadow-soft sm:flex-row sm:px-5"
    >
      <p className="text-sm text-brand-muted" aria-live="polite">
        Page <span className="font-semibold text-brand-forest">{currentPage}</span> of{" "}
        <span className="font-semibold text-brand-forest">{totalPages}</span>
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          data-testid="pagination-prev"
          className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-full border border-brand-line-strong bg-white px-3.5 text-sm font-semibold text-brand-forest transition-colors hover:border-brand-leaf/50 hover:bg-brand-leaf-soft/60 disabled:pointer-events-none disabled:opacity-40"
        >
          <ChevronLeft aria-hidden className="size-4" />
          Previous
        </button>

        {items.map((item, index) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${index}`}
              aria-hidden
              className="inline-flex size-10 items-center justify-center text-sm text-brand-muted"
            >
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => item !== currentPage && onPageChange(item)}
              aria-label={`Go to page ${item}`}
              aria-current={item === currentPage ? "page" : undefined}
              data-testid={`pagination-page-${item}`}
              className={cn(
                "inline-flex size-10 cursor-pointer items-center justify-center rounded-full border text-sm font-semibold transition-colors",
                item === currentPage
                  ? "border-brand-forest bg-brand-forest text-brand-cream shadow-soft"
                  : "border-brand-line-strong bg-white text-brand-forest hover:border-brand-leaf/50 hover:bg-brand-leaf-soft/60",
              )}
            >
              {item}
            </button>
          ),
        )}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          data-testid="pagination-next"
          className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-full border border-brand-line-strong bg-white px-3.5 text-sm font-semibold text-brand-forest transition-colors hover:border-brand-leaf/50 hover:bg-brand-leaf-soft/60 disabled:pointer-events-none disabled:opacity-40"
        >
          Next
          <ChevronRight aria-hidden className="size-4" />
        </button>
      </div>
    </nav>
  );
}

/** Suspense fallback used while the URL-driven explorer hydrates. */
export function BatchesExplorerFallback() {
  return (
    <>
      <section className="relative border-b border-brand-line/70 bg-brand-cream-deep/50 pt-12 pb-10 sm:pt-16 sm:pb-12">
        <Container>
          <Skeleton className="h-4 w-40 rounded-full" />
          <Skeleton className="mt-4 h-11 w-full max-w-xl rounded-2xl" />
          <Skeleton className="mt-4 h-5 w-full max-w-2xl rounded-full" />
          <Skeleton className="mt-2 h-5 w-3/4 max-w-xl rounded-full" />
        </Container>
      </section>
      <section className="py-10 sm:py-12" aria-busy="true" aria-label="Loading harvest batches">
        <Container>
          <Skeleton className="h-[9.5rem] w-full rounded-[1.75rem] sm:h-[7.25rem]" />
          <Skeleton className="mt-7 h-5 w-56 rounded-full" />
          <div className="mt-5">
            <BatchGridSkeleton count={PAGE_SIZE} />
          </div>
        </Container>
      </section>
    </>
  );
}
