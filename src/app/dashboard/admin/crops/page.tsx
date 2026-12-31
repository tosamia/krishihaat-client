"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import { Loader2, Pencil, Plus, Power, PowerOff, Sprout, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { CropFormModal } from "@/components/dashboard/crop-form-modal";
import { ConfirmDialog } from "@/components/dashboard/modal";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/dashboard/states";
import { ActiveBadge } from "@/components/dashboard/status-badge";
import { MobileList, TableWrap, Td, Th } from "@/components/dashboard/table-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { useResource } from "@/hooks/use-resource";
import { ApiClientError } from "@/lib/api/client";
import { deleteCrop, getAdminCrops, updateCrop } from "@/lib/api/dashboard";
import { resolveCropImage } from "@/lib/crop-images";
import type { Crop } from "@/types/dashboard";

function CropThumb({ crop }: { crop: Crop }) {
  return (
    <div className="relative size-12 shrink-0 overflow-hidden rounded-xl border border-brand-line bg-brand-cream-deep">
      <Image
        src={resolveCropImage(crop)}
        alt={`${crop.name} crop`}
        fill
        unoptimized
        sizes="48px"
        className="object-cover"
      />
    </div>
  );
}

export default function AdminCropsPage() {
  const { token } = useAuth();
  const [formTarget, setFormTarget] = useState<"new" | Crop | null>(null);
  const [deleting, setDeleting] = useState<Crop | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const loadCrops = useCallback(
    (signal: AbortSignal) => getAdminCrops(token ?? "", signal),
    [token],
  );
  const { data, error, loading, reload } = useResource(token ? "admin-crops" : null, loadCrops);

  if (!token) return null;

  const crops = data ?? [];
  const activeCount = crops.filter((crop) => crop.isActive).length;

  const handleToggle = async (crop: Crop) => {
    if (busy) return;
    setBusy(`${crop.id}:toggle`);
    try {
      await updateCrop(crop.id, { isActive: !crop.isActive }, token);
      toast.success(crop.isActive ? `“${crop.name}” deactivated` : `“${crop.name}” activated`);
    } catch (toggleError) {
      toast.error(
        toggleError instanceof ApiClientError
          ? toggleError.message
          : "Could not update this crop. Please try again.",
      );
    } finally {
      setBusy(null);
      reload();
    }
  };

  const handleDelete = async () => {
    if (!deleting || busy) return;
    const target = deleting;
    setBusy(`${target.id}:delete`);
    try {
      await deleteCrop(target.id, token);
      toast.success(`“${target.name}” was deleted from the master list`);
    } catch (deleteError) {
      toast.error(
        deleteError instanceof ApiClientError
          ? deleteError.message
          : "Could not delete this crop. Please try again.",
      );
    } finally {
      setBusy(null);
      setDeleting(null);
      reload();
    }
  };

  const renderActions = (crop: Crop, compact = false) => (
    <div className={compact ? "mt-4 flex flex-wrap items-center gap-1.5 border-t border-brand-line pt-4" : "flex flex-wrap items-center gap-1.5"}>
      <Button
        type="button"
        variant="outline"
        size="xs"
        className="rounded-full"
        onClick={() => setFormTarget(crop)}
        disabled={busy !== null}
        data-testid={`edit-crop-${crop.id}`}
      >
        <Pencil aria-hidden />
        Edit
      </Button>
      <Button
        type="button"
        variant="outline"
        size="xs"
        className="rounded-full"
        onClick={() => void handleToggle(crop)}
        disabled={busy !== null}
        data-testid={`toggle-crop-${crop.id}`}
      >
        {busy === `${crop.id}:toggle` ? (
          <Loader2 className="animate-spin" aria-hidden />
        ) : crop.isActive ? (
          <PowerOff aria-hidden />
        ) : (
          <Power aria-hidden />
        )}
        {crop.isActive ? "Deactivate" : "Activate"}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="xs"
        className="rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={() => setDeleting(crop)}
        disabled={busy !== null}
        data-testid={`delete-crop-${crop.id}`}
      >
        <Trash2 aria-hidden />
        Delete
      </Button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">Manage Crops</span>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-brand-forest sm:text-4xl">
            Master crop list
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brand-muted">
            Crops power operator batch creation and marketplace categories. Deactivate a crop to hide
            it from new batches; delete only crops that no harvest batch uses.
          </p>
        </div>
        <Button
          type="button"
          className="rounded-full"
          onClick={() => setFormTarget("new")}
          data-testid="add-crop-button"
        >
          <Plus aria-hidden />
          Add a crop
        </Button>
      </div>

      {!loading && !error && data && (
        <p className="text-xs font-semibold tracking-wide text-brand-muted" data-testid="crops-count">
          {crops.length} {crops.length === 1 ? "crop" : "crops"} · {activeCount} active · {crops.length - activeCount} inactive
        </p>
      )}

      {error && <ErrorState message={error} onRetry={reload} />}

      {loading && <TableSkeleton rows={5} />}

      {!loading && !error && crops.length === 0 && (
        <EmptyState
          icon={Sprout}
          title="No crops in the master list yet"
          description="Add at least one active crop so verified operators can publish harvest batches."
          action={
            <Button type="button" className="rounded-full" onClick={() => setFormTarget("new")}>
              <Plus aria-hidden />
              Add the first crop
            </Button>
          }
        />
      )}

      {!loading && !error && crops.length > 0 && (
        <>
          <TableWrap label="Master crop list" minWidth="min-w-[56rem]">
            <thead>
              <tr>
                <Th>Crop</Th>
                <Th>Category</Th>
                <Th>Season</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-line">
              {crops.map((crop) => (
                <tr key={crop.id} data-testid="crop-row" className="transition-colors hover:bg-brand-cream/60">
                  <Td>
                    <div className="flex items-center gap-3">
                      <CropThumb crop={crop} />
                      <div className="min-w-0">
                        <p className="font-semibold text-brand-forest">{crop.name}</p>
                        {crop.description ? (
                          <p className="mt-0.5 line-clamp-1 max-w-[16rem] text-xs text-brand-muted">{crop.description}</p>
                        ) : (
                          <p className="mt-0.5 text-xs text-brand-muted">No description</p>
                        )}
                      </div>
                    </div>
                  </Td>
                  <Td className="whitespace-nowrap">{crop.category}</Td>
                  <Td className="whitespace-nowrap">{crop.season || "—"}</Td>
                  <Td>
                    <ActiveBadge active={crop.isActive} />
                  </Td>
                  <Td className="min-w-[15rem]">{renderActions(crop)}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>

          <MobileList>
            {crops.map((crop) => (
              <article
                key={crop.id}
                data-testid="crop-card"
                className="rounded-[1.5rem] border border-brand-line bg-white p-4 shadow-soft"
              >
                <div className="flex items-start gap-3">
                  <CropThumb crop={crop} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-brand-forest">{crop.name}</p>
                    <p className="mt-0.5 text-xs text-brand-muted">
                      {crop.category} · {crop.season || "Season not set"}
                    </p>
                  </div>
                  <ActiveBadge active={crop.isActive} />
                </div>
                {crop.description && (
                  <p className="mt-3 text-xs leading-relaxed text-brand-muted">{crop.description}</p>
                )}
                {renderActions(crop, true)}
              </article>
            ))}
          </MobileList>
        </>
      )}

      {formTarget && (
        <CropFormModal
          key={formTarget === "new" ? "new-crop" : formTarget.id}
          crop={formTarget === "new" ? undefined : formTarget}
          token={token}
          onClose={() => setFormTarget(null)}
          onSaved={() => {
            setFormTarget(null);
            reload();
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete this crop?"
          description={
            <div className="space-y-2">
              <p>
                <strong className="font-semibold text-brand-forest">{deleting.name}</strong> will be
                permanently removed from the master crop list.
              </p>
              <p>
                Crops used by any harvest batch cannot be deleted. If this crop is already in use, the
                server will reject the request — deactivate it instead.
              </p>
            </div>
          }
          confirmLabel="Delete crop"
          cancelLabel="Keep crop"
          loading={busy === `${deleting.id}:delete`}
          onConfirm={() => void handleDelete()}
          onCancel={() => setDeleting(null)}
          testId="delete-crop-dialog"
        />
      )}
    </div>
  );
}
