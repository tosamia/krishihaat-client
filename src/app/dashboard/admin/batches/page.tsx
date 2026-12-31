import { PlaceholderPanel } from "@/components/dashboard/placeholder-panel";

export default function AdminBatchesPage() {
  return (
    <PlaceholderPanel
      eyebrow="All Batches"
      title="Platform batches"
      description="A read-only table of every harvest batch with status filters will appear here in Phase 03."
      backHref="/dashboard/admin"
      backLabel="Back to Overview"
    />
  );
}
