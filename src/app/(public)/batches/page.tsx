import { Suspense } from "react";
import { BatchesExplorer, BatchesExplorerFallback } from "@/components/batches/batches-explorer";

export const metadata = {
  title: "Harvest Batches",
  description:
    "Browse open harvest batches from verified farmer groups. Search by harvest or crop, filter by category and district, and pre-order fresh produce in kilograms before it is picked.",
};

export default function BatchesPage() {
  return (
    <Suspense fallback={<BatchesExplorerFallback />}>
      <BatchesExplorer />
    </Suspense>
  );
}
