"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";
import { dashboardPathForRole } from "@/lib/auth/types";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login?next=%2Fdashboard");
      return;
    }
    router.replace(dashboardPathForRole(user.role));
  }, [user, loading, router]);

  return null;
}
