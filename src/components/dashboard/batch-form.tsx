"use client";

import { useState } from "react";
import { AlertCircle, CalendarDays, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { ImageUploader } from "@/components/dashboard/image-uploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BANGLADESH_DISTRICTS } from "@/constants/districts";
import { ApiClientError } from "@/lib/api/client";
import { createBatch, updateBatch } from "@/lib/api/dashboard";
import { formatBdt, formatKg } from "@/lib/format";
import type { Batch } from "@/types/api";
import type { BatchPayload, Crop } from "@/types/dashboard";

type FieldKey =
  | "cropId"
  | "title"
  | "description"
  | "image"
  | "district"
  | "harvestDate"
  | "totalKg"
  | "pricePerKg"
  | "minOrderKg"
  | "deliveryCharge";

type FieldErrors = Partial<Record<FieldKey, string>>;

const FIELD_IDS: Record<FieldKey, string> = {
  cropId: "batch-crop",
  title: "batch-title",
  description: "batch-description",
  image: "batch-image-url",
  district: "batch-district",
  harvestDate: "batch-harvest-date",
  totalKg: "batch-total-kg",
  pricePerKg: "batch-price",
  minOrderKg: "batch-min-order",
  deliveryCharge: "batch-delivery-charge",
};

const FIELD_ORDER: FieldKey[] = [
  "cropId",
  "title",
  "description",
  "image",
  "district",
  "harvestDate",
  "totalKg",
  "pricePerKg",
  "minOrderKg",
  "deliveryCharge",
];

const SELECT_CLASS =
  "h-11 w-full cursor-pointer rounded-xl border border-brand-line-strong bg-white px-3.5 text-sm text-brand-forest outline-none focus-visible:border-brand-leaf focus-visible:ring-3 focus-visible:ring-brand-leaf/25 aria-invalid:border-destructive disabled:cursor-not-allowed disabled:bg-brand-cream-deep disabled:opacity-70";
const TEXTAREA_CLASS =
  "min-h-[5.5rem] w-full resize-y rounded-xl border border-brand-line-strong bg-white px-3.5 py-2.5 text-sm text-brand-forest shadow-[0_1px_2px_rgba(22,61,40,0.05)] outline-none placeholder:text-brand-muted/70 focus-visible:border-brand-leaf focus-visible:ring-3 focus-visible:ring-brand-leaf/25 aria-invalid:border-destructive";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-destructive">
      <AlertCircle aria-hidden className="mt-px size-3.5 shrink-0" />
      {message}
    </p>
  );
}

function parseNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : null;
}

function hasAtMostTwoDecimals(value: number): boolean {
  return Math.abs(Math.round(value * 100) - value * 100) < 1e-6;
}

/** Evaluated on submit only, outside the component's render/purity analysis. */
function isHarvestDateInPast(date: Date): boolean {
  return date.getTime() <= Date.now();
}

interface BatchFormProps {
  mode: "create" | "edit";
  crops: Crop[];
  token: string;
  initial?: Batch;
  onSaved: (batch: Batch) => void;
  onCancel?: () => void;
}

/**
 * Reusable batch form for the operator Add Batch page and the Edit modal.
 * Mount it with a key per batch so state initialises from props without effects.
 */
export function BatchForm({ mode, crops, token, initial, onSaved, onCancel }: BatchFormProps) {
  const initialDate = initial ? initial.harvestDate.slice(0, 10) : "";

  const [cropId, setCropId] = useState(initial?.cropId ?? "");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [image, setImage] = useState(initial?.image ?? "");
  const [district, setDistrict] = useState(initial?.district ?? "");
  const [harvestDate, setHarvestDate] = useState(initialDate);
  const [totalKg, setTotalKg] = useState(initial ? String(initial.totalKg) : "");
  const [pricePerKg, setPricePerKg] = useState(initial ? String(initial.pricePerKg) : "");
  const [minOrderKg, setMinOrderKg] = useState(initial ? String(initial.minOrderKg) : "");
  const [deliveryCharge, setDeliveryCharge] = useState(
    initial ? String(initial.deliveryCharge) : "",
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const cropOptions = crops.map((crop) => ({ value: crop.id, label: `${crop.name} — ${crop.category}` }));
  if (initial && !cropOptions.some((option) => option.value === initial.cropId)) {
    cropOptions.unshift({ value: initial.cropId, label: `${initial.cropName} (currently inactive)` });
  }

  const clearError = (field: FieldKey) => {
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const validate = (): { nextErrors: FieldErrors; payload: BatchPayload | null } => {
    const nextErrors: FieldErrors = {};

    if (!cropId) nextErrors.cropId = "Choose an active crop.";
    else if (!cropOptions.some((option) => option.value === cropId)) {
      nextErrors.cropId = "Choose one of the available crops.";
    }

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 3) nextErrors.title = "Title must be at least 3 characters.";
    else if (trimmedTitle.length > 120) nextErrors.title = "Title must be 120 characters or fewer.";

    if (description.trim().length > 2000) {
      nextErrors.description = "Description must be 2,000 characters or fewer.";
    }

    const trimmedImage = image.trim();
    if (trimmedImage && !/^https?:\/\/\S+$/i.test(trimmedImage)) {
      nextErrors.image = "Image must be a valid http(s) URL or left blank.";
    } else if (trimmedImage.length > 500) {
      nextErrors.image = "Image URL is too long.";
    }

    if (!district) nextErrors.district = "Select a district.";
    else if (district.trim().length < 2 || district.trim().length > 60) {
      nextErrors.district = "District must be between 2 and 60 characters.";
    }

    let isoHarvestDate: string | null = null;
    if (!harvestDate) {
      nextErrors.harvestDate = "Choose a harvest date.";
    } else {
      const parsedDate = new Date(`${harvestDate}T12:00:00.000Z`);
      if (Number.isNaN(parsedDate.getTime())) {
        nextErrors.harvestDate = "Enter a valid harvest date.";
      } else {
        const dateChanged = mode === "create" || harvestDate !== initialDate;
        if (dateChanged && isHarvestDateInPast(parsedDate)) {
          nextErrors.harvestDate = "Harvest date must be in the future.";
        } else {
          isoHarvestDate = parsedDate.toISOString();
        }
      }
    }

    const parsedTotalKg = parseNumber(totalKg);
    if (parsedTotalKg === null) {
      nextErrors.totalKg = "Total kg is required.";
    } else if (!Number.isInteger(parsedTotalKg)) {
      nextErrors.totalKg = "Total kg must be a whole number.";
    } else if (parsedTotalKg <= 0) {
      nextErrors.totalKg = "Total kg must be greater than 0.";
    } else if (parsedTotalKg > 10_000_000) {
      nextErrors.totalKg = "Total kg is too large.";
    } else if (initial && parsedTotalKg < initial.soldKg) {
      nextErrors.totalKg = `Total kg cannot be lower than the ${formatKg(initial.soldKg)} already sold.`;
    }

    const parsedPrice = parseNumber(pricePerKg);
    if (parsedPrice === null) {
      nextErrors.pricePerKg = "Price per kg is required.";
    } else if (parsedPrice <= 0) {
      nextErrors.pricePerKg = "Price per kg must be greater than 0.";
    } else if (!hasAtMostTwoDecimals(parsedPrice)) {
      nextErrors.pricePerKg = "Price per kg may have at most 2 decimal places.";
    }

    const parsedMinOrder = parseNumber(minOrderKg);
    if (parsedMinOrder === null) {
      nextErrors.minOrderKg = "Minimum order is required.";
    } else if (!Number.isInteger(parsedMinOrder)) {
      nextErrors.minOrderKg = "Minimum order must be a whole number of kg.";
    } else if (parsedMinOrder <= 0) {
      nextErrors.minOrderKg = "Minimum order must be greater than 0.";
    } else if (parsedMinOrder > 10_000_000) {
      nextErrors.minOrderKg = "Minimum order is too large.";
    } else if (parsedTotalKg !== null && parsedTotalKg > 0 && parsedMinOrder > parsedTotalKg) {
      nextErrors.minOrderKg = "Minimum order cannot be greater than total kg.";
    }

    const parsedDelivery = parseNumber(deliveryCharge);
    if (parsedDelivery === null) {
      nextErrors.deliveryCharge = "Delivery charge is required (enter 0 for free delivery).";
    } else if (parsedDelivery < 0) {
      nextErrors.deliveryCharge = "Delivery charge cannot be negative.";
    } else if (!hasAtMostTwoDecimals(parsedDelivery)) {
      nextErrors.deliveryCharge = "Delivery charge may have at most 2 decimal places.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return { nextErrors, payload: null };
    }

    const cleanDescription = description.trim();
    const cleanImage = image.trim();

    if (mode === "create" || !initial) {
      const payload: BatchPayload = {
        cropId,
        title: trimmedTitle,
        description: cleanDescription,
        image: cleanImage,
        district: district.trim(),
        harvestDate: isoHarvestDate ?? "",
        totalKg: parsedTotalKg!,
        pricePerKg: parsedPrice!,
        minOrderKg: parsedMinOrder!,
        deliveryCharge: parsedDelivery!,
      };
      return { nextErrors, payload };
    }

    // Edit: send only changed fields so untouched values never re-trigger
    // rules such as "harvest date must be in the future".
    const payload: BatchPayload = {};
    if (cropId !== initial.cropId) payload.cropId = cropId;
    if (trimmedTitle !== initial.title) payload.title = trimmedTitle;
    if (cleanDescription !== (initial.description ?? "")) payload.description = cleanDescription;
    if (cleanImage !== (initial.image ?? "")) payload.image = cleanImage;
    if (district.trim() !== initial.district) payload.district = district.trim();
    if (harvestDate !== initialDate) payload.harvestDate = isoHarvestDate ?? "";
    if (parsedTotalKg !== initial.totalKg) payload.totalKg = parsedTotalKg!;
    if (parsedPrice !== initial.pricePerKg) payload.pricePerKg = parsedPrice!;
    if (parsedMinOrder !== initial.minOrderKg) payload.minOrderKg = parsedMinOrder!;
    if (parsedDelivery !== initial.deliveryCharge) payload.deliveryCharge = parsedDelivery!;

    if (Object.keys(payload).length === 0) {
      toast.info("No changes to save.");
      return { nextErrors, payload: null };
    }
    return { nextErrors, payload };
  };

  const applyServerErrors = (details: unknown) => {
    if (!Array.isArray(details)) return false;
    const nextErrors: FieldErrors = {};
    for (const detail of details) {
      if (typeof detail !== "object" || detail === null) continue;
      const { path, message } = detail as { path?: unknown; message?: unknown };
      if (
        typeof path === "string" &&
        typeof message === "string" &&
        (FIELD_ORDER as string[]).includes(path) &&
        !nextErrors[path as FieldKey]
      ) {
        nextErrors[path as FieldKey] = message;
      }
    }
    if (Object.keys(nextErrors).length === 0) return false;
    setErrors((previous) => ({ ...previous, ...nextErrors }));
    return true;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    setSubmitError(null);
    const { nextErrors, payload } = validate();
    if (!payload) {
      const first = FIELD_ORDER.find((field) => nextErrors[field]);
      if (first) document.getElementById(FIELD_IDS[first])?.focus();
      if (Object.keys(nextErrors).length > 0) {
        toast.error("Please check the highlighted fields before saving.");
      }
      return;
    }

    setSaving(true);
    try {
      const saved =
        mode === "create" || !initial
          ? await createBatch(payload, token)
          : await updateBatch(initial.id, payload, token);
      onSaved(saved);
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.code === "VALIDATION_ERROR" && applyServerErrors(error.details)) {
          setSubmitError("Some batch details need attention. Please review the highlighted fields.");
          toast.error("Please review the highlighted fields.");
        } else {
          setSubmitError(error.message);
          toast.error(error.message);
        }
      } else {
        const message = "We could not save this harvest batch right now. Please try again.";
        setSubmitError(message);
        toast.error(message);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      data-testid="batch-form"
      aria-label={mode === "create" ? "Add harvest batch" : "Edit harvest batch"}
      className="space-y-5"
    >
      {submitError && (
        <div
          role="alert"
          data-testid="batch-submit-error"
          className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/8 px-3.5 py-3 text-sm leading-relaxed text-destructive"
        >
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          <p className="font-semibold">{submitError}</p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <Label htmlFor="batch-crop" className="mb-1.5">
            Crop (active crops only)
          </Label>
          <select
            id="batch-crop"
            value={cropId}
            onChange={(event) => {
              setCropId(event.target.value);
              clearError("cropId");
            }}
            aria-invalid={Boolean(errors.cropId)}
            className={SELECT_CLASS}
          >
            <option value="">Select a crop</option>
            {cropOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <FieldError id="batch-crop-error" message={errors.cropId} />
        </div>

        <div className="min-w-0">
          <Label htmlFor="batch-district" className="mb-1.5">
            Farm district
          </Label>
          <select
            id="batch-district"
            value={district}
            onChange={(event) => {
              setDistrict(event.target.value);
              clearError("district");
            }}
            aria-invalid={Boolean(errors.district)}
            className={SELECT_CLASS}
          >
            <option value="">Select district</option>
            {BANGLADESH_DISTRICTS.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <FieldError id="batch-district-error" message={errors.district} />
        </div>

        <div className="min-w-0 sm:col-span-2">
          <Label htmlFor="batch-title" className="mb-1.5">
            Batch title
          </Label>
          <Input
            id="batch-title"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              clearError("title");
            }}
            placeholder="e.g. Rajshahi Himsagar Mango — premium harvest"
            maxLength={120}
            aria-invalid={Boolean(errors.title)}
          />
          <FieldError id="batch-title-error" message={errors.title} />
        </div>

        <div className="min-w-0 sm:col-span-2">
          <Label htmlFor="batch-description" className="mb-1.5">
            Description <span className="font-normal text-brand-muted">(optional)</span>
          </Label>
          <textarea
            id="batch-description"
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              clearError("description");
            }}
            rows={3}
            maxLength={2000}
            placeholder="Tell buyers about the harvest, ripeness, grading or packaging."
            aria-invalid={Boolean(errors.description)}
            className={TEXTAREA_CLASS}
          />
          <FieldError id="batch-description-error" message={errors.description} />
        </div>

        <div className="min-w-0 sm:col-span-2">
          <ImageUploader
            id="batch-image"
            kind="batch"
            value={image}
            onChange={(url) => {
              setImage(url);
              clearError("image");
            }}
            token={token}
            disabled={saving}
          />
          <FieldError id="batch-image-error" message={errors.image} />
        </div>

        <div className="min-w-0">
          <Label htmlFor="batch-harvest-date" className="mb-1.5">
            Harvest date
          </Label>
          <div className="relative">
            <Input
              id="batch-harvest-date"
              type="date"
              value={harvestDate}
              onChange={(event) => {
                setHarvestDate(event.target.value);
                clearError("harvestDate");
              }}
              aria-invalid={Boolean(errors.harvestDate)}
              className="pr-10"
            />
            <CalendarDays
              aria-hidden
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-brand-muted"
            />
          </div>
          <FieldError id="batch-harvest-date-error" message={errors.harvestDate} />
        </div>

        <div className="min-w-0">
          <Label htmlFor="batch-total-kg" className="mb-1.5">
            Total kg
          </Label>
          <Input
            id="batch-total-kg"
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={totalKg}
            onChange={(event) => {
              setTotalKg(event.target.value);
              clearError("totalKg");
            }}
            placeholder="e.g. 1200"
            aria-invalid={Boolean(errors.totalKg)}
          />
          <FieldError id="batch-total-kg-error" message={errors.totalKg} />
          {mode === "edit" && initial && initial.soldKg > 0 && (
            <p className="mt-1.5 text-xs text-brand-muted">
              {formatKg(initial.soldKg)} already sold · minimum total {formatKg(initial.soldKg)}.
            </p>
          )}
        </div>

        <div className="min-w-0">
          <Label htmlFor="batch-price" className="mb-1.5">
            Price per kg (BDT)
          </Label>
          <Input
            id="batch-price"
            type="number"
            inputMode="decimal"
            min={0.01}
            step="0.01"
            value={pricePerKg}
            onChange={(event) => {
              setPricePerKg(event.target.value);
              clearError("pricePerKg");
            }}
            placeholder="e.g. 120"
            aria-invalid={Boolean(errors.pricePerKg)}
          />
          <FieldError id="batch-price-error" message={errors.pricePerKg} />
        </div>

        <div className="min-w-0">
          <Label htmlFor="batch-min-order" className="mb-1.5">
            Minimum order (kg)
          </Label>
          <Input
            id="batch-min-order"
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={minOrderKg}
            onChange={(event) => {
              setMinOrderKg(event.target.value);
              clearError("minOrderKg");
            }}
            placeholder="e.g. 5"
            aria-invalid={Boolean(errors.minOrderKg)}
          />
          <FieldError id="batch-min-order-error" message={errors.minOrderKg} />
        </div>

        <div className="min-w-0">
          <Label htmlFor="batch-delivery-charge" className="mb-1.5">
            Delivery charge (BDT)
          </Label>
          <Input
            id="batch-delivery-charge"
            type="number"
            inputMode="decimal"
            min={0}
            step="0.01"
            value={deliveryCharge}
            onChange={(event) => {
              setDeliveryCharge(event.target.value);
              clearError("deliveryCharge");
            }}
            placeholder="e.g. 150 (0 for free)"
            aria-invalid={Boolean(errors.deliveryCharge)}
          />
          <FieldError id="batch-delivery-charge-error" message={errors.deliveryCharge} />
        </div>
      </div>

      {mode === "edit" && initial && (
        <p className="rounded-2xl bg-brand-cream/80 px-3.5 py-2.5 text-xs leading-relaxed text-brand-muted">
          Current price: {formatBdt(initial.pricePerKg)}/kg · sold {formatKg(initial.soldKg)} of{" "}
          {formatKg(initial.totalKg)}. Only open batches can be edited.
        </p>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button type="button" variant="outline" className="rounded-full" onClick={onCancel} disabled={saving}>
            Cancel
          </Button>
        )}
        <Button type="submit" className="rounded-full" disabled={saving}>
          {saving ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
          {saving
            ? mode === "create"
              ? "Publishing batch..."
              : "Saving changes..."
            : mode === "create"
              ? "Publish harvest batch"
              : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
