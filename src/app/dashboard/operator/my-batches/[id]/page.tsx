import { Suspense } from "react";
import { BatchOrdersView } from "@/components/dashboard/batch-orders-view";
import { TableSkeleton } from "@/components/dashboard/states";

async function BatchOrdersContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BatchOrdersView batchId={id} />;
}

export default function OperatorBatchOrdersPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<TableSkeleton rows={5} />}>
      <BatchOrdersContent params={params} />
    </Suspense>
  );
}
