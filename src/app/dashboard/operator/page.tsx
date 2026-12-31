"use client";

import { useCallback } from "react";
import Link from "next/link";
import { Layers, PackageOpen, ShieldAlert, Sprout, TrendingUp } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { ErrorState, StatCardsSkeleton } from "@/components/dashboard/states";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { useResource } from "@/hooks/use-resource";
import { getOperatorStats } from "@/lib/api/dashboard";
import { formatBdt, formatKg } from "@/lib/format";

export default function OperatorDashboardPage() {
  const { user, token } = useAuth();

  const loadStats = useCallback(
    (signal: AbortSignal) => getOperatorStats(token ?? "", signal),
    [token],
  );
  const { data, error, loading, reload } = useResource(
    token ? "operator-overview-stats" : null,
    loadStats,
  );

  if (!user) return null;

  return (
    <div className="space-y-6">
      {!user.isVerified && (
        <div
          role="status"
          data-testid="operator-verification-banner"
          className="flex items-start gap-3 rounded-[1.5rem] border border-brand-gold/70 bg-brand-gold-soft/70 p-4 text-brand-forest sm:p-5"
        >
          <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div>
            <p className="text-sm leading-relaxed font-medium">
              Your account is waiting for admin verification. You can create batches after you are
              verified.
            </p>
            <p className="mt-1 text-xs leading-relaxed text-brand-forest/75">
              An admin will review your farm details shortly. You can still explore your dashboard
              and existing batches while you wait.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">Operator overview</span>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-brand-forest sm:text-4xl">
            {user.farmName || user.name}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-brand-muted">
            Live harvest performance from your batches and paid pre-orders. Revenue counts valid
            payments only.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/dashboard/operator/my-batches">My Batches</Link>
          </Button>
          {user.isVerified && (
            <Button asChild className="rounded-full">
              <Link href="/dashboard/operator/add-batch">Add a Batch</Link>
            </Button>
          )}
        </div>
      </div>

      {error && !data && <ErrorState message={error} onRetry={reload} />}

      {loading && <StatCardsSkeleton />}

      {data && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" data-testid="operator-stats">
          <StatCard
            label="Total Batches"
            value={data.totalBatches.toLocaleString("en-US")}
            hint="All harvest batches you have created"
            icon={Layers}
          />
          <StatCard
            label="Open Batches"
            value={data.openBatches.toLocaleString("en-US")}
            hint="Currently accepting pre-orders"
            icon={PackageOpen}
          />
          <StatCard
            label="Total Kg Sold"
            value={formatKg(data.totalKgSold)}
            hint="From paid orders"
            icon={Sprout}
          />
          <StatCard
            label="Total Revenue (BDT)"
            value={formatBdt(data.totalRevenue)}
            hint="Sum of valid payments"
            icon={TrendingUp}
          />
        </div>
      )}

      {!user.isVerified && (
        <div className="rounded-[1.5rem] border border-brand-line bg-white p-5 shadow-soft sm:p-6">
          <p className="font-display text-xl font-semibold text-brand-forest">
            What happens after verification?
          </p>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-muted">
            Once an admin marks your operator account as verified, the Add Batch page unlocks and you
            can publish harvests with your crop, district, harvest date, price per kg and available
            quantity. Buyers can then pre-order directly from your farm.
          </p>
        </div>
      )}
    </div>
  );
}
