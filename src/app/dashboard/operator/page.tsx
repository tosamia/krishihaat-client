"use client";

import Link from "next/link";
import { Layers, Package, Sprout, TrendingUp, ShieldAlert } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";

export default function OperatorDashboardPage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="space-y-6">
      {!user.isVerified && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-[1.5rem] border border-brand-gold/70 bg-brand-gold-soft/70 p-4 text-brand-forest sm:p-5"
        >
          <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
          <p className="text-sm leading-relaxed font-medium">
            Your account is waiting for admin verification. You can create batches after you are
            verified.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">Operator overview</span>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-brand-forest sm:text-4xl">
            {user.farmName || user.name}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-brand-muted">
            Batch management and aggregation statistics arrive in Phases 03–04. Your account role is{" "}
            <strong>{user.role}</strong>
            {user.isVerified ? " and verified." : " and awaiting verification."}
          </p>
        </div>
        {user.isVerified && (
          <Button asChild className="rounded-full">
            <Link href="/dashboard/operator/add-batch">Add a Batch</Link>
          </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Batches" value="—" hint="Phase 03" icon={Layers} />
        <StatCard label="Open Batches" value="—" hint="Phase 03" icon={Package} />
        <StatCard label="Total Kg Sold" value="—" hint="Phase 04" icon={Sprout} />
        <StatCard label="Total Revenue (BDT)" value="—" hint="Valid payments" icon={TrendingUp} />
      </div>
    </div>
  );
}
