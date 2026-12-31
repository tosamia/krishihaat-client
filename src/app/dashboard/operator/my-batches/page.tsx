import { PlaceholderPanel } from "@/components/dashboard/placeholder-panel";

export default function OperatorMyBatchesPage() {
  return (
    <PlaceholderPanel
      eyebrow="My Batches"
      title="Harvest batches"
      description="Create, edit, status-transition and view buyer lists for your batches once the batch module launches in Phase 03."
      backHref="/dashboard/operator"
      backLabel="Back to Overview"
    />
  );
}
