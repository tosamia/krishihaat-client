import { PlaceholderPanel } from "@/components/dashboard/placeholder-panel";

export default function UserOrdersPage() {
  return (
    <PlaceholderPanel
      eyebrow="My Orders"
      title="My pre-orders"
      description="Your orders from harvest batches will appear here with status and payment badges once pre-orders launch in Phase 04."
      backHref="/dashboard/user"
      backLabel="Back to Overview"
    />
  );
}
