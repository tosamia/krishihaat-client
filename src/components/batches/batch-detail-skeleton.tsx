import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";

/** Structural placeholder for /batches/[id] while the batch loads. */
export function BatchDetailSkeleton() {
  return (
    <div className="py-8 sm:py-10" aria-busy="true" aria-label="Loading harvest batch">
      <Container>
        <Skeleton className="h-4 w-56 rounded-full" />
        <div className="mt-6 flex flex-wrap gap-2">
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
        <Skeleton className="mt-4 h-12 w-full max-w-2xl rounded-2xl" />
        <Skeleton className="mt-2.5 h-12 w-3/5 max-w-xl rounded-2xl" />
        <div className="mt-4 flex flex-wrap gap-4">
          <Skeleton className="h-4 w-32 rounded-full" />
          <Skeleton className="h-4 w-40 rounded-full" />
          <Skeleton className="h-4 w-36 rounded-full" />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-10">
          <div className="min-w-0 space-y-6">
            <Skeleton className="aspect-[16/10] w-full rounded-[2rem]" />
            <div className="rounded-[1.75rem] border border-brand-line bg-white p-6">
              <Skeleton className="h-6 w-44 rounded-lg" />
              <Skeleton className="mt-4 h-4 w-full rounded-full" />
              <Skeleton className="mt-2 h-4 w-11/12 rounded-full" />
              <Skeleton className="mt-2 h-4 w-2/3 rounded-full" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="h-[5.25rem] rounded-2xl" />
              ))}
            </div>
            <Skeleton className="h-40 w-full rounded-[1.75rem]" />
          </div>
          <Skeleton className="h-[34rem] w-full rounded-[1.9rem]" />
        </div>
      </Container>
    </div>
  );
}
