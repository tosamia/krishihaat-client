import { PlaceholderPanel } from "@/components/dashboard/placeholder-panel";

/** Unverified operators are blocked by DashboardShell before this page renders. */
export default function OperatorAddBatchPage() {
  return (
    <PlaceholderPanel
      eyebrow="Add a Batch"
      title="Open a new harvest batch"
      description="Batch creation (crop, title, description, image, district, harvest date, kg, price and minimum order) will be enabled here in Phase 03 for verified operators."
      backHref="/dashboard/operator"
      backLabel="Back to Overview"
    />
  );
}
