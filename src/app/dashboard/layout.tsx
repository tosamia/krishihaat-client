import { DashboardShell } from "@/components/dashboard/dashboard-shell";

/** Dashboard layout: collapsible sidebar + top bar, protected by DashboardShell. */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
