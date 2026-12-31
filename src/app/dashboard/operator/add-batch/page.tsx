"use client";

import { useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BadgeCheck, Info, ShieldCheck, Sprout, UserRound } from "lucide-react";
import { toast } from "sonner";
import { BatchForm } from "@/components/dashboard/batch-form";
import { EmptyState, ErrorState } from "@/components/dashboard/states";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useResource } from "@/hooks/use-resource";
import { getActiveCrops } from "@/lib/api/dashboard";
import type { Batch } from "@/types/api";

/** Unverified operators are blocked by DashboardShell before this page renders. */
export default function OperatorAddBatchPage() {
  const { user, token } = useAuth();
  const router = useRouter();

  const loadCrops = useCallback((signal: AbortSignal) => getActiveCrops(signal), []);
  const cropsResource = useResource("operator-active-crops", loadCrops);

  if (!user) return null;
  if (!user.isVerified) return null;

  const crops = cropsResource.data ?? [];

  const handleSaved = (batch: Batch) => {
    toast.success(`“${batch.title}” is now open for pre-orders`);
    router.push("/dashboard/operator/my-batches");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">Add a Batch</span>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-brand-forest sm:text-4xl">
            Open a new harvest batch
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-muted">
            Publish an upcoming harvest for buyers to pre-order. Active crops only; the batch opens
            immediately with its full quantity available.
          </p>
        </div>
        <Button asChild variant="outline" className="rounded-full">
          <Link href="/dashboard/operator/my-batches">Back to My Batches</Link>
        </Button>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="min-w-0 rounded-[1.75rem] border border-brand-line bg-white p-5 shadow-soft sm:p-7">
          <div className="mb-5 flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-brand-leaf-soft text-brand-forest">
              <Sprout className="size-4" aria-hidden />
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold text-brand-forest">Harvest details</h2>
              <p className="text-xs text-brand-muted">All fields are validated before publishing.</p>
            </div>
          </div>

          {!token && (
            <ErrorState message="Your session token is missing. Please log in again to add a batch." />
          )}

          {token && cropsResource.loading && (
            <div className="space-y-4" aria-busy="true" aria-label="Loading active crops">
              <div className="grid gap-4 sm:grid-cols-2">
                <Skeleton className="h-11 w-full rounded-xl" />
                <Skeleton className="h-11 w-full rounded-xl" />
              </div>
              <Skeleton className="h-11 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
              <div className="grid gap-4 sm:grid-cols-2">
                <Skeleton className="h-11 w-full rounded-xl" />
                <Skeleton className="h-11 w-full rounded-xl" />
                <Skeleton className="h-11 w-full rounded-xl" />
                <Skeleton className="h-11 w-full rounded-xl" />
              </div>
              <div className="flex justify-end">
                <Skeleton className="h-11 w-44 rounded-full" />
              </div>
            </div>
          )}

          {token && cropsResource.error && !cropsResource.data && (
            <ErrorState message={cropsResource.error} onRetry={cropsResource.reload} />
          )}

          {token && cropsResource.data && crops.length === 0 && (
            <EmptyState
              icon={Sprout}
              title="No active crops available yet"
              description="An admin needs to add or reactivate at least one crop in the master crop list before you can publish a harvest batch."
              action={
                <Button asChild variant="outline" className="rounded-full">
                  <Link href="/dashboard/operator">Back to Overview</Link>
                </Button>
              }
            />
          )}

          {token && cropsResource.data && crops.length > 0 && (
            <BatchForm
              key={`new-batch-${user.id}`}
              mode="create"
              crops={crops}
              token={token}
              onSaved={handleSaved}
            />
          )}
        </section>

        <aside className="space-y-4">
          <section className="rounded-[1.75rem] border border-brand-line bg-white p-5 shadow-soft">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-brand-gold-soft text-brand-forest">
                <UserRound className="size-4" aria-hidden />
              </span>
              <h2 className="font-display text-lg font-semibold text-brand-forest">Selling as</h2>
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-[0.68rem] font-semibold tracking-[0.08em] text-brand-muted uppercase">
                  Operator name
                </dt>
                <dd className="mt-0.5 font-semibold text-brand-forest">{user.name}</dd>
              </div>
              <div>
                <dt className="text-[0.68rem] font-semibold tracking-[0.08em] text-brand-muted uppercase">
                  Farm / group name
                </dt>
                <dd className="mt-0.5 font-semibold text-brand-forest">{user.farmName || "—"}</dd>
              </div>
              <div>
                <dt className="text-[0.68rem] font-semibold tracking-[0.08em] text-brand-muted uppercase">
                  Email
                </dt>
                <dd className="mt-0.5 text-xs break-all text-brand-forest">{user.email}</dd>
              </div>
            </dl>
            <p className="mt-4 flex items-start gap-1.5 rounded-2xl bg-brand-cream/80 px-3 py-2.5 text-xs leading-relaxed text-brand-muted">
              <BadgeCheck className="mt-0.5 size-3.5 shrink-0 text-brand-leaf-deep" aria-hidden />
              Taken from your verified session and copied onto the published batch. Update them in your
              profile.
            </p>
          </section>

          <section className="rounded-[1.75rem] border border-brand-leaf/25 bg-brand-forest p-5 text-brand-cream shadow-soft">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-xl bg-brand-gold text-brand-forest">
                <ShieldCheck className="size-4" aria-hidden />
              </span>
              <h2 className="font-display text-lg font-semibold text-brand-cream">Good to know</h2>
            </div>
            <ul className="mt-4 space-y-3 text-xs leading-relaxed text-brand-cream/80">
              <li className="flex gap-2">
                <Info className="mt-0.5 size-3.5 shrink-0 text-brand-gold" aria-hidden />
                The batch opens with available kg equal to total kg; stock only decreases after a
                verified payment.
              </li>
              <li className="flex gap-2">
                <Info className="mt-0.5 size-3.5 shrink-0 text-brand-gold" aria-hidden />
                Harvest date must be in the future. The minimum order cannot exceed total kg.
              </li>
              <li className="flex gap-2">
                <Info className="mt-0.5 size-3.5 shrink-0 text-brand-gold" aria-hidden />
                You can edit an open batch later, but total kg cannot drop below the kilograms already
                sold.
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
