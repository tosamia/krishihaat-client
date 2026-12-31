import { Suspense } from "react";
import { BatchDetail } from "@/components/batches/batch-detail";
import { BatchDetailSkeleton } from "@/components/batches/batch-detail-skeleton";

export const metadata = {
  title: "Harvest Details",
  description:
    "See live inventory, harvest date, verified farmer group details and pre-order this harvest in kilograms before it is picked.",
};

export default function BatchDetailPage() {
  return (
    <Suspense fallback={<BatchDetailSkeleton />}>
      <BatchDetail />
    </Suspense>
  );
}
