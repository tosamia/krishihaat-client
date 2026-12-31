import { PlaceholderPanel } from "@/components/dashboard/placeholder-panel";

export default function AdminTransactionsPage() {
  return (
    <PlaceholderPanel
      eyebrow="Transactions"
      title="Payment records"
      description="All VALID, FAILED and CANCELLED payment records with total valid revenue will appear here in Phase 05."
      backHref="/dashboard/admin"
      backLabel="Back to Overview"
    />
  );
}
