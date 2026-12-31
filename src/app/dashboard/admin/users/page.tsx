import { PlaceholderPanel } from "@/components/dashboard/placeholder-panel";

export default function AdminUsersPage() {
  return (
    <PlaceholderPanel
      eyebrow="Manage Users"
      title="Users and operator verification"
      description="The admin users API (GET /api/admin/users and PATCH /api/admin/users/:id/verify) is live. This management table will be wired in an upcoming phase."
      backHref="/dashboard/admin"
      backLabel="Back to Overview"
    />
  );
}
