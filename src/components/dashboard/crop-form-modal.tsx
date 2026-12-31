"use client";

import { useState } from "react";
import { AlertCircle, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { ImageUploader } from "@/components/dashboard/image-uploader";
import { Modal } from "@/components/dashboard/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiClientError } from "@/lib/api/client";
import { createCrop, updateCrop } from "@/lib/api/dashboard";
import { CROP_CATEGORIES } from "@/types/api";
import type { Crop } from "@/types/dashboard";

type FieldKey = "name" | "category" | "image" | "season" | "description";
type FieldErrors = Partial<Record<FieldKey, string>>;

const FIELD_IDS: Record<FieldKey, string> = {
  name: "crop-name",
  category: "crop-category",
  image: "crop-image-url",
  season: "crop-season",
  description: "crop-description",
};

const SELECT_CLASS =
  "h-11 w-full cursor-pointer rounded-xl border border-brand-line-strong bg-white px-3.5 text-sm text-brand-forest outline-none focus-visible:border-brand-leaf focus-visible:ring-3 focus-visible:ring-brand-leaf/25 aria-invalid:border-destructive";
const TEXTAREA_CLASS =
  "min-h-[5rem] w-full resize-y rounded-xl border border-brand-line-strong bg-white px-3.5 py-2.5 text-sm text-brand-forest shadow-[0_1px_2px_rgba(22,61,40,0.05)] outline-none placeholder:text-brand-muted/70 focus-visible:border-brand-leaf focus-visible:ring-3 focus-visible:ring-brand-leaf/25 aria-invalid:border-destructive";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-destructive">
      <AlertCircle aria-hidden className="mt-px size-3.5 shrink-0" />
      {message}
    </p>
  );
}

interface CropFormModalProps {
  crop?: Crop;
  token: string;
  onClose: () => void;
  onSaved: (crop: Crop) => void;
}

/** Add / Edit crop dialog with real ImgBB upload and inline validation. */
export function CropFormModal({ crop, token, onClose, onSaved }: CropFormModalProps) {
  const isEdit = Boolean(crop);
  const [name, setName] = useState(crop?.name ?? "");
  const [category, setCategory] = useState(crop?.category ?? "");
  const [image, setImage] = useState(crop?.image ?? "");
  const [season, setSeason] = useState(crop?.season ?? "");
  const [description, setDescription] = useState(crop?.description ?? "");
  const [isActive, setIsActive] = useState(crop?.isActive ?? true);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const clearError = (field: FieldKey) => {
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    setSubmitError(null);

    const nextErrors: FieldErrors = {};
    const trimmedName = name.trim();
    const trimmedImage = image.trim();
    const trimmedSeason = season.trim();
    const trimmedDescription = description.trim();

    if (trimmedName.length < 2) nextErrors.name = "Crop name must be at least 2 characters.";
    else if (trimmedName.length > 80) nextErrors.name = "Crop name must be 80 characters or fewer.";

    if (!(CROP_CATEGORIES as readonly string[]).includes(category)) {
      nextErrors.category = "Choose a crop category.";
    }
    if (trimmedImage && !/^https?:\/\/\S+$/i.test(trimmedImage)) {
      nextErrors.image = "Image must be a valid http(s) URL or left blank.";
    } else if (trimmedImage.length > 500) {
      nextErrors.image = "Image URL is too long.";
    }
    if (trimmedSeason.length > 60) nextErrors.season = "Season must be 60 characters or fewer.";
    if (trimmedDescription.length > 1000) {
      nextErrors.description = "Description must be 1,000 characters or fewer.";
    }

    setErrors(nextErrors);
    const firstError = (Object.keys(FIELD_IDS) as FieldKey[]).find((field) => nextErrors[field]);
    if (firstError) {
      document.getElementById(FIELD_IDS[firstError])?.focus();
      toast.error("Please check the highlighted crop fields.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: trimmedName,
        category,
        image: trimmedImage,
        season: trimmedSeason,
        description: trimmedDescription,
        isActive,
      };
      const saved = crop ? await updateCrop(crop.id, payload, token) : await createCrop(payload, token);
      toast.success(crop ? "Crop updated successfully" : "Crop added to the master list");
      onSaved(saved);
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.code === "VALIDATION_ERROR" && Array.isArray(error.details)) {
          const serverErrors: FieldErrors = {};
          for (const detail of error.details) {
            if (typeof detail !== "object" || detail === null) continue;
            const { path, message } = detail as { path?: unknown; message?: unknown };
            if (
              typeof path === "string" &&
              typeof message === "string" &&
              (path in FIELD_IDS) &&
              !serverErrors[path as FieldKey]
            ) {
              serverErrors[path as FieldKey] = message;
            }
          }
          if (Object.keys(serverErrors).length > 0) {
            setErrors(serverErrors);
            setSubmitError("Some crop fields need attention. Please review the highlighted fields.");
            toast.error("Please review the highlighted crop fields.");
            return;
          }
        }
        setSubmitError(error.message);
        toast.error(error.message);
      } else {
        const message = "We could not save this crop right now. Please try again.";
        setSubmitError(message);
        toast.error(message);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={isEdit ? "Edit crop" : "Add a crop"}
      description={
        isEdit
          ? "Update the master crop details. Crops attached to batches should be deactivated rather than deleted."
          : "New crops become available to verified operators for future harvest batches."
      }
      onClose={saving ? () => undefined : onClose}
      testId="crop-form-modal"
    >
      <form onSubmit={handleSubmit} noValidate data-testid="crop-form" className="space-y-4">
        {submitError && (
          <div
            role="alert"
            data-testid="crop-submit-error"
            className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/8 px-3.5 py-3 text-sm leading-relaxed text-destructive"
          >
            <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
            <p className="font-semibold">{submitError}</p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <Label htmlFor="crop-name" className="mb-1.5">
              Crop name
            </Label>
            <Input
              id="crop-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                clearError("name");
              }}
              placeholder="e.g. Himsagar Mango"
              maxLength={80}
              aria-invalid={Boolean(errors.name)}
            />
            <FieldError message={errors.name} />
          </div>
          <div className="min-w-0">
            <Label htmlFor="crop-category" className="mb-1.5">
              Category
            </Label>
            <select
              id="crop-category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                clearError("category");
              }}
              aria-invalid={Boolean(errors.category)}
              className={SELECT_CLASS}
            >
              <option value="">Select category</option>
              {CROP_CATEGORIES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <FieldError message={errors.category} />
          </div>
          <div className="min-w-0">
            <Label htmlFor="crop-season" className="mb-1.5">
              Season <span className="font-normal text-brand-muted">(optional)</span>
            </Label>
            <Input
              id="crop-season"
              value={season}
              onChange={(event) => {
                setSeason(event.target.value);
                clearError("season");
              }}
              placeholder="e.g. Summer · May–July"
              maxLength={60}
              aria-invalid={Boolean(errors.season)}
            />
            <FieldError message={errors.season} />
          </div>
          <div className="flex min-w-0 items-end pb-1">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-brand-forest">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(event) => setIsActive(event.target.checked)}
                className="size-4 cursor-pointer accent-[var(--brand-forest)]"
              />
              Active — visible to operators when adding batches
            </label>
          </div>
          <div className="min-w-0 sm:col-span-2">
            <ImageUploader
              id="crop-image"
              kind="crop"
              value={image}
              onChange={(url) => {
                setImage(url);
                clearError("image");
              }}
              token={token}
              disabled={saving}
            />
            <FieldError message={errors.image} />
          </div>
          <div className="min-w-0 sm:col-span-2">
            <Label htmlFor="crop-description" className="mb-1.5">
              Description <span className="font-normal text-brand-muted">(optional)</span>
            </Label>
            <textarea
              id="crop-description"
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                clearError("description");
              }}
              rows={3}
              maxLength={1000}
              placeholder="Flavour, growing region or grading notes for buyers."
              aria-invalid={Boolean(errors.description)}
              className={TEXTAREA_CLASS}
            />
            <FieldError message={errors.description} />
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-brand-line pt-4 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" className="rounded-full" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" className="rounded-full" disabled={saving}>
            {saving ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
            {saving ? "Saving..." : isEdit ? "Save crop" : "Add crop"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
