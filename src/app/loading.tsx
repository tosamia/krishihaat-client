import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex-1 py-32" aria-busy="true" aria-label="Loading KrishiHaat">
      <Container className="grid gap-12 lg:grid-cols-[1.04fr_0.96fr] lg:items-center">
        <div>
          <Skeleton className="h-7 w-52 rounded-full" />
          <div className="mt-6 space-y-3">
            <Skeleton className="h-14 w-full max-w-xl rounded-2xl" />
            <Skeleton className="h-14 w-4/5 max-w-lg rounded-2xl" />
          </div>
          <div className="mt-6 space-y-2.5">
            <Skeleton className="h-4 w-full max-w-lg" />
            <Skeleton className="h-4 w-11/12 max-w-md" />
          </div>
          <div className="mt-8 flex gap-3">
            <Skeleton className="h-13 w-44 rounded-full" />
            <Skeleton className="h-13 w-36 rounded-full" />
          </div>
        </div>
        <Skeleton className="aspect-[5/5.4] w-full max-w-[500px] justify-self-center rounded-[2.3rem]" />
      </Container>
    </div>
  );
}
