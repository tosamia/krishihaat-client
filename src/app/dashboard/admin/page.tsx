"use client";

import { Users, Sprout, Layers, Wallet } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { useAuth } from "@/components/providers/auth-provider";

export default function AdminDashboardPage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow">Platform overview</span>
        <h1 className="mt-1.5 font-display text-3xl font-semibold text-brand-forest sm:text-4xl">
          Admin analytics
        </h1>
        <p className="mt-2 max-w-xl text-sm text-brand-muted">
          Aggregation stats and the revenue chart arrive in Phase 06 once crops, batches and
          payments are live.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Users" value="—" hint="Phase 06 aggregation" icon={Users} />
        <StatCard label="Total Operators" value="—" hint="Incl. awaiting verification" icon={Sprout} />
        <StatCard label="Total Batches" value="—" hint="Phase 06 aggregation" icon={Layers} />
        <StatCard label="Total Revenue (BDT)" value="—" hint="Valid payments" icon={Wallet} />
      </div>

      <div className="rounded-[1.75rem] border border-dashed border-brand-line-strong bg-white/70 p-10 text-center">
        <p className="font-display text-xl font-semibold text-brand-forest">Analytics chart placeholder</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-brand-muted">
          Revenue by crop category and orders per month will be rendered from MongoDB aggregation
          pipelines.
        </p>
      </div>
    </div>
  );
}
