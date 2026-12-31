import { PlaceholderPanel } from "@/components/dashboard/placeholder-panel";

export default function UserPaymentsPage() {
  return (
    <PlaceholderPanel
      eyebrow="Payment History"
      title="Your transactions"
      description="Valid, failed and cancelled SSLCommerz sandbox transactions will be listed here once payments launch in Phase 05."
      backHref="/dashboard/user"
      backLabel="Back to Overview"
    />
  );
}
