import { PlaceholderPanel } from "@/components/dashboard/placeholder-panel";

export default function AdminCropsPage() {
  return (
    <PlaceholderPanel
      eyebrow="Manage Crops"
      title="Master crop list"
      description="Add, edit, activate, deactivate and delete crops (when unused by batches) in Phase 03."
      backHref="/dashboard/admin"
      backLabel="Back to Overview"
    />
  );
}
