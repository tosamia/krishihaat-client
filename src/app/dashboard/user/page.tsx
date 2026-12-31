"use client";

import { useCallback } from "react";
import Link from "next/link";
import { Activity, ArrowUpRight, ShoppingBag, Wallet, Wheat } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { ErrorState, StatCardsSkeleton } from "@/components/dashboard/states";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { useResource } from "@/hooks/use-resource";
import { getUserStats } from "@/lib/api/dashboard";
import { formatBdt, formatKg } from "@/lib/format";

export default function UserDashboardPage() {
  const { user, token } = useAuth();

  const loadStats = useCallback(
    (signal: AbortSignal) => getUserStats(token ?? "", signal),
    [token],
  );
  const { data, error, loading, reload } = useResource(token ? "buyer-overview-stats" : null, loadStats);

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">Overview</span>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-brand-forest sm:text-4xl">
            Welcome, {user.name.split(" ")[0]}.
          </h1>
          <p className="mt-2 max-w-xl text-sm text-brand-muted">
            Your live pre-order summary from KrishiHaat. Figures update from your orders and valid
            payments only.
          </p>
        </div>
        <Button asChild className="rounded-full">
          <Link href="/batches">Browse harvests</Link>
        </Button>
      </div>

      {error && !data && <ErrorState message={error} onRetry={reload} />}

      {loading && <StatCardsSkeleton />}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" data-testid="buyer-stats">
            <StatCard
              label="Total Orders"
              value={data.totalOrders.toLocaleString("en-US")}
              hint="All pre-orders you have placed"
              icon={ShoppingBag}
            />
            <StatCard
              label="Active Orders"
              value={data.activeOrders.toLocaleString("en-US")}
              hint="Confirmed + dispatched"
              icon={Activity}
            />
            <StatCard
              label="Total Kg Purchased"
              value={formatKg(data.totalKgPurchased)}
              hint="Kilograms from paid orders"
              icon={Wheat}
            />
            <StatCard
              label="Total Spent (BDT)"
              value={formatBdt(data.totalSpent)}
              hint="Sum of valid payments"
              icon={Wallet}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Link
              href="/dashboard/user/orders"
              className="group rounded-[1.5rem] border border-brand-line bg-white p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-brand-leaf/50 hover:shadow-card"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-10 items-center justify-center rounded-2xl bg-brand-leaf-soft text-brand-forest">
                  <ShoppingBag className="size-5" aria-hidden />
                </span>
                <ArrowUpRight className="size-4 text-brand-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
              </div>
              <p className="mt-4 font-display text-lg font-semibold text-brand-forest">My Orders</p>
              <p className="mt-1 text-xs leading-relaxed text-brand-muted">
                Track every harvest pre-order, its status and payment state.
              </p>
            </Link>
            <Link
              href="/dashboard/user/payments"
              className="group rounded-[1.5rem] border border-brand-line bg-white p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-brand-leaf/50 hover:shadow-card"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-10 items-center justify-center rounded-2xl bg-brand-gold-soft text-brand-forest">
                  <Wallet className="size-5" aria-hidden />
                </span>
                <ArrowUpRight className="size-4 text-brand-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
              </div>
              <p className="mt-4 font-display text-lg font-semibold text-brand-forest">Payment History</p>
              <p className="mt-1 text-xs leading-relaxed text-brand-muted">
                Review transaction IDs, amounts, methods and gateway statuses.
              </p>
            </Link>
            <Link
              href="/batches"
              className="group rounded-[1.5rem] border border-brand-leaf/30 bg-brand-forest p-5 text-brand-cream shadow-soft transition-all hover:-translate-y-0.5 hover:bg-brand-forest-deep hover:shadow-card"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-10 items-center justify-center rounded-2xl bg-brand-gold text-brand-forest">
                  <Wheat className="size-5" aria-hidden />
                </span>
                <ArrowUpRight className="size-4 text-brand-gold transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
              </div>
              <p className="mt-4 font-display text-lg font-semibold text-brand-cream">Reserve this season&apos;s harvest</p>
              <p className="mt-1 text-xs leading-relaxed text-brand-cream/75">
                Browse open harvest batches straight from verified farmer groups.
              </p>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
