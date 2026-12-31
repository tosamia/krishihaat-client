import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Placeholder matching the BatchCard geometry for loading states. */
export function BatchCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-[1.9rem] border border-brand-line bg-white shadow-card",
        className,
      )}
    >
      <div className="m-2.5 mb-0">
        <Skeleton className="aspect-[16/10] w-full rounded-[1.45rem]" />
      </div>
      <div className="flex flex-1 flex-col px-5 pt-4 pb-5 sm:px-6 sm:pb-6">
        <Skeleton className="h-3 w-2/3 rounded-full" />
        <Skeleton className="mt-3 h-6 w-11/12 rounded-lg" />
        <Skeleton className="mt-1.5 h-6 w-3/5 rounded-lg" />
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Skeleton className="h-[4.1rem] rounded-2xl" />
          <Skeleton className="h-[4.1rem] rounded-2xl" />
        </div>
        <Skeleton className="mt-4 h-1.5 w-full rounded-full" />
        <Skeleton className="mt-3 h-3 w-3/4 rounded-full" />
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <Skeleton className="h-3 w-1/3 rounded-full" />
          <Skeleton className="h-9 w-28 rounded-full" />
        </div>
      </div>
    </div>
  );
}

/** Grid of card skeletons used by the marketplace and homepage sections. */
export function BatchGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <BatchCardSkeleton key={index} />
      ))}
    </div>
  );
}
