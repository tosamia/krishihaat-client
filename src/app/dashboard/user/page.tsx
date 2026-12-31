"use client";

import Link from "next/link";
import { ShoppingBag, Wallet, Wheat, Activity } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";

export default function UserDashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">Overview</span>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-brand-forest sm:text-4xl">
            Welcome{user ? `, ${user.name.split(" ")[0]}` : ""}.
          </h1>
          <p className="mt-2 max-w-xl text-sm text-brand-muted">
            Your pre-order summary will update automatically as you order harvests. Live ordering
            and aggregation stats arrive in Phase 04.
          </p>
        </div>
        <Button asChild className="rounded-full">
          <Link href="/batches">Browse Batch</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Orders" value="—" hint="Phase 04" icon={ShoppingBag} />
        <StatCard label="Active Orders" value="—" hint="Confirmed + dispatched" icon={Activity} />
        <StatCard label="Total Kg Purchased" value="—" hint="Phase 04" icon={Wheat} />
        <StatCard label="Total Spent (BDT)" value="—" hint="Phase 04" icon={Wallet} />
      </div>

      <div className="rounded-[1.75rem] border border-dashed border-brand-line-strong bg-white/70 p-8 text-center">
        <p className="font-display text-xl font-semibold text-brand-forest">No orders yet</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-brand-muted">
          Once harvest batches open, your confirmed orders and payment history will appear under
          My Orders and Payment History.
        </p>
      </div>
    </div>
  );
}
