"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Ban,
  CheckCircle2,
  Eye,
  Loader2,
  Package,
  Pencil,
  Plus,
  ShieldAlert,
  Trash2,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { BatchForm } from "@/components/dashboard/batch-form";
import { ConfirmDialog, Modal } from "@/components/dashboard/modal";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/dashboard/states";
import { BatchStatusBadge } from "@/components/dashboard/status-badge";
import { MobileList, TableWrap, Td, Th } from "@/components/dashboard/table-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { useResource } from "@/hooks/use-resource";
import { ApiClientError } from "@/lib/api/client";
import {
  deleteBatch,
  getActiveCrops,
  getMyBatches,
  transitionBatchStatus,
} from "@/lib/api/dashboard";
import { resolveBatchImage } from "@/lib/crop-images";
import { formatBdt, formatHarvestDate, formatKg } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Batch } from "@/types/api";
import type { BatchTransitionTarget } from "@/types/dashboard";

const BATCH_FILTERS = [
  { value: "", label: "All" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
] as const;

const EMPTY_BATCHES: Batch[] = [];

function BatchThumb({ batch }: { batch: Batch }) {
  return (
    <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-brand-line bg-brand-cream-deep">
      <Image
        src={resolveBatchImage(batch)}
        alt={`${batch.cropName} harvest`}
        fill
        unoptimized
        sizes="48px"
        className="object-cover"
      />
    </div>
  );
}

function SoldProgress({ batch }: { batch: Batch }) {
  const percent = batch.totalKg > 0 ? Math.min(100, Math.round((batch.soldKg / batch.totalKg) * 100)) : 0;
  return (
    <div>
      <p className="text-sm font-semibold whitespace-nowrap text-brand-forest">
        {formatKg(batch.soldKg)} <span className="font-normal text-brand-muted">/ {formatKg(batch.totalKg)}</span>
      </p>
      <div className="mt-1.5 h-1.5 w-24 overflow-hidden rounded-full bg-brand-cream-deep" aria-hidden>
        <div className="h-full rounded-full bg-brand-leaf" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export default function OperatorMyBatchesPage() {
  const { user, token } = useAuth();
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState<Batch | null>(null);
  const [cancelling, setCancelling] = useState<Batch | null>(null);
  const [deleting, setDeleting] = useState<Batch | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const loadBatches = useCallback(
    (signal: AbortSignal) => getMyBatches(token ?? "", status ? { status } : {}, signal),
    [token, status],
  );
  const batchesResource = useResource(
    token ? `operator-batches:${status || "all"}` : null,
    loadBatches,
  );
  const loadCrops = useCallback((signal: AbortSignal) => getActiveCrops(signal), []);
  const cropsResource = useResource("operator-active-crops", loadCrops);

  if (!token) return null;

  const batches = batchesResource.data ?? EMPTY_BATCHES;
  const activeFilter = BATCH_FILTERS.find((filter) => filter.value === status);

  const applyTransition = async (
    batch: Batch,
    target: BatchTransitionTarget,
    closeCancelDialog = false,
  ) => {
    if (busy) return;
    setBusy(`${batch.id}:${target}`);
    try {
      await transitionBatchStatus(batch.id, target, token);
      if (target === "dispatched") {
        toast.success("Batch marked as dispatched. Confirmed orders moved to dispatched.");
      } else if (target === "delivered") {
        toast.success("Batch marked as delivered. Dispatched orders are now delivered.");
      } else {
        toast.success("Batch cancelled. Confirmed orders were cancelled and paid orders marked Refund Pending.");
      }
    } catch (error) {
      toast.error(
        error instanceof ApiClientError
          ? error.message
          : "Could not update the batch status. Please try again.",
      );
    } finally {
      setBusy(null);
      if (closeCancelDialog) setCancelling(null);
      batchesResource.reload();
    }
  };

  const handleDelete = async () => {
    if (!deleting || busy) return;
    const target = deleting;
    setBusy(`${target.id}:delete`);
    try {
      await deleteBatch(target.id, token);
      toast.success(`“${target.title}” was deleted`);
    } catch (error) {
      toast.error(
        error instanceof ApiClientError
          ? error.message
          : "Could not delete this batch. Please try again.",
      );
    } finally {
      setBusy(null);
      setDeleting(null);
      batchesResource.reload();
    }
  };

  const renderActions = (batch: Batch, compact = false) => {
    const btnSize = compact ? "sm" : "xs";
    const dispatchBusy = busy === `${batch.id}:dispatched`;
    const deliverBusy = busy === `${batch.id}:delivered`;
    return (
      <div className={cn("flex flex-wrap items-center gap-1.5", compact && "mt-4 border-t border-brand-line pt-4")}>
        <Button asChild variant="outline" size={btnSize} className="rounded-full">
          <Link href={`/dashboard/operator/my-batches/${batch.id}`} data-testid={`view-orders-${batch.id}`}>
            <Eye aria-hidden />
            View Orders
          </Link>
        </Button>
        {batch.status === "open" && (
          <>
            <Button
              type="button"
              variant="outline"
              size={btnSize}
              className="rounded-full"
              onClick={() => setEditing(batch)}
              disabled={busy !== null}
              data-testid={`edit-batch-${batch.id}`}
            >
              <Pencil aria-hidden />
              Edit
            </Button>
            <Button
              type="button"
              size={btnSize}
              className="rounded-full"
              onClick={() => void applyTransition(batch, "dispatched")}
              disabled={busy !== null}
              data-testid={`dispatch-batch-${batch.id}`}
            >
              {dispatchBusy ? <Loader2 className="animate-spin" aria-hidden /> : <Truck aria-hidden />}
              Mark Dispatched
            </Button>
            <Button
              type="button"
              variant="destructive"
              size={btnSize}
              className="rounded-full"
              onClick={() => setCancelling(batch)}
              disabled={busy !== null}
              data-testid={`cancel-batch-${batch.id}`}
            >
              <Ban aria-hidden />
              Cancel Batch
            </Button>
          </>
        )}
        {batch.status === "dispatched" && (
          <Button
            type="button"
            size={btnSize}
            className="rounded-full"
            onClick={() => void applyTransition(batch, "delivered")}
            disabled={busy !== null}
            data-testid={`deliver-batch-${batch.id}`}
          >
            {deliverBusy ? <Loader2 className="animate-spin" aria-hidden /> : <CheckCircle2 aria-hidden />}
            Mark Delivered
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          size={btnSize}
          className="rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => setDeleting(batch)}
          disabled={busy !== null}
          data-testid={`delete-batch-${batch.id}`}
        >
          <Trash2 aria-hidden />
          Delete
        </Button>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">My Batches</span>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-brand-forest sm:text-4xl">
            Your harvest batches
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-muted">
            Edit open batches, move statuses along the harvest flow, review buyer orders and remove
            batches that have no confirmed orders.
          </p>
        </div>
        {user?.isVerified && (
          <Button asChild className="rounded-full" data-testid="add-batch-link">
            <Link href="/dashboard/operator/add-batch">
              <Plus aria-hidden />
              Add a Batch
            </Link>
          </Button>
        )}
      </div>

      {user && !user.isVerified && (
        <div
          role="status"
          data-testid="operator-verification-banner"
          className="flex items-start gap-3 rounded-[1.5rem] border border-brand-gold/70 bg-brand-gold-soft/70 p-4 text-brand-forest"
        >
          <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
          <p className="text-sm leading-relaxed font-medium">
            Your operator account is awaiting admin verification. You cannot publish new batches
            until an admin verifies your farm; existing batches remain visible below.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter batches by status">
        {BATCH_FILTERS.map((filter) => {
          const isActive = status === filter.value;
          return (
            <button
              key={filter.value || "all"}
              type="button"
              data-testid={`my-batches-filter-${filter.value || "all"}`}
              aria-pressed={isActive}
              onClick={() => setStatus(filter.value)}
              className={cn(
                "inline-flex h-9 cursor-pointer items-center rounded-full border px-4 text-xs font-semibold transition-colors",
                isActive
                  ? "border-brand-forest bg-brand-forest text-brand-cream shadow-soft"
                  : "border-brand-line-strong bg-white text-brand-forest hover:border-brand-leaf/50 hover:bg-brand-leaf-soft/60",
              )}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {!batchesResource.loading && !batchesResource.error && batchesResource.data && (
        <p className="text-xs font-semibold tracking-wide text-brand-muted" data-testid="my-batches-count">
          {batches.length} {batches.length === 1 ? "batch" : "batches"}
          {status ? ` marked ${activeFilter?.label ?? status}` : " in total"}
        </p>
      )}

      {batchesResource.error && <ErrorState message={batchesResource.error} onRetry={batchesResource.reload} />}

      {batchesResource.loading && <TableSkeleton rows={4} />}

      {!batchesResource.loading && !batchesResource.error && batches.length === 0 && (
        <EmptyState
          icon={Package}
          title={status ? `No ${(activeFilter?.label ?? status).toLowerCase()} batches` : "No harvest batches yet"}
          description={
            status
              ? "None of your batches currently have this status. Try clearing the filter."
              : "Publish your first harvest batch so buyers can pre-order directly from your farm."
          }
          action={
            status ? (
              <Button type="button" variant="outline" className="rounded-full" onClick={() => setStatus("")}>
                Clear filter
              </Button>
            ) : user?.isVerified ? (
              <Button asChild className="rounded-full">
                <Link href="/dashboard/operator/add-batch">
                  <Plus aria-hidden />
                  Add a Batch
                </Link>
              </Button>
            ) : undefined
          }
        />
      )}

      {!batchesResource.loading && !batchesResource.error && batches.length > 0 && (
        <>
          <TableWrap label="My harvest batches" minWidth="min-w-[76rem]">
            <thead>
              <tr>
                <Th>Batch</Th>
                <Th>Harvest date</Th>
                <Th>Sold / Total</Th>
                <Th className="text-right">Price per kg</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-line">
              {batches.map((batch) => (
                <tr key={batch.id} data-testid={`my-batch-row-${batch.id}`} className="transition-colors hover:bg-brand-cream/60">
                  <Td>
                    <div className="flex items-center gap-3">
                      <BatchThumb batch={batch} />
                      <div className="min-w-0">
                        <p className="max-w-[15rem] truncate font-semibold text-brand-forest">{batch.title}</p>
                        <p className="mt-0.5 text-xs text-brand-muted">
                          {batch.cropName} · {batch.district}
                        </p>
                        <p className="mt-0.5 font-mono text-[0.65rem] text-brand-muted">{batch.id}</p>
                      </div>
                    </div>
                  </Td>
                  <Td className="whitespace-nowrap">{formatHarvestDate(batch.harvestDate)}</Td>
                  <Td>
                    <SoldProgress batch={batch} />
                  </Td>
                  <Td className="text-right font-semibold whitespace-nowrap">{formatBdt(batch.pricePerKg)}</Td>
                  <Td>
                    <BatchStatusBadge status={batch.status} />
                  </Td>
                  <Td className="min-w-[17rem]">{renderActions(batch)}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>

          <MobileList>
            {batches.map((batch) => (
              <article
                key={batch.id}
                data-testid="my-batch-card"
                className="rounded-[1.5rem] border border-brand-line bg-white p-4 shadow-soft"
              >
                <div className="flex items-start gap-3">
                  <BatchThumb batch={batch} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-brand-forest">{batch.title}</p>
                    <p className="mt-0.5 text-xs text-brand-muted">
                      {batch.cropName} · {batch.district}
                    </p>
                  </div>
                  <BatchStatusBadge status={batch.status} />
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                  <div>
                    <dt className="text-[0.68rem] font-semibold tracking-wide text-brand-muted uppercase">Harvest date</dt>
                    <dd className="mt-0.5 text-brand-forest">{formatHarvestDate(batch.harvestDate)}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.68rem] font-semibold tracking-wide text-brand-muted uppercase">Price per kg</dt>
                    <dd className="mt-0.5 font-semibold text-brand-forest">{formatBdt(batch.pricePerKg)}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-[0.68rem] font-semibold tracking-wide text-brand-muted uppercase">Sold / Total</dt>
                    <dd className="mt-1">
                      <SoldProgress batch={batch} />
                    </dd>
                  </div>
                </dl>
                {renderActions(batch, true)}
              </article>
            ))}
          </MobileList>
        </>
      )}

      {editing && (
        <Modal
          title="Edit harvest batch"
          description="Only open batches can be edited. Total kg cannot go below the kilograms already sold."
          size="lg"
          onClose={() => {
            if (!busy) setEditing(null);
          }}
          testId="edit-batch-modal"
        >
          <BatchForm
            key={editing.id}
            mode="edit"
            crops={cropsResource.data ?? []}
            token={token}
            initial={editing}
            onCancel={() => setEditing(null)}
            onSaved={() => {
              toast.success("Harvest batch updated");
              setEditing(null);
              batchesResource.reload();
            }}
          />
        </Modal>
      )}

      {cancelling && (
        <ConfirmDialog
          title="Cancel this harvest batch?"
          description={
            <div className="space-y-2">
              <p>
                <strong className="font-semibold text-brand-forest">{cancelling.title}</strong> will be
                cancelled and disappear from the public marketplace immediately.
              </p>
              <p>
                Any <strong className="font-semibold text-brand-forest">confirmed</strong> orders will be
                cancelled and paid orders will become{" "}
                <strong className="font-semibold text-brand-clay">Refund Pending</strong>.
              </p>
              <p>This cannot be undone — cancelled batches are final.</p>
            </div>
          }
          confirmLabel="Cancel batch"
          cancelLabel="Keep batch open"
          loading={busy === `${cancelling.id}:cancelled`}
          onConfirm={() => void applyTransition(cancelling, "cancelled", true)}
          onCancel={() => setCancelling(null)}
          testId="cancel-batch-dialog"
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete this harvest batch?"
          description={
            <div className="space-y-2">
              <p>
                <strong className="font-semibold text-brand-forest">{deleting.title}</strong> will be
                permanently removed from KrishiHaat.
              </p>
              <p>
                Deletion is only allowed when the batch has no confirmed orders. If buyers already
                have confirmed, dispatched or delivered orders, the server will reject the request.
              </p>
            </div>
          }
          confirmLabel="Delete batch"
          cancelLabel="Keep batch"
          loading={busy === `${deleting.id}:delete`}
          onConfirm={() => void handleDelete()}
          onCancel={() => setDeleting(null)}
          testId="delete-batch-dialog"
        />
      )}
    </div>
  );
}
