"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageIcon, Loader2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiClientError } from "@/lib/api/client";
import { uploadImage } from "@/lib/api/dashboard";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_BYTES = 5 * 1024 * 1024;

function isPreviewable(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.startsWith("/images/") || /^https?:\/\/\S+$/i.test(trimmed);
}

interface ImageUploaderProps {
  id: string;
  value: string;
  onChange: (url: string) => void;
  token: string | null;
  kind: "crop" | "batch";
  label?: string;
  hint?: string;
  disabled?: boolean;
}

/**
 * Image field with real ImgBB upload (POST /api/uploads/image) and a manual
 * URL fallback. Upload errors (including a missing server key) are surfaced
 * honestly with toasts – no URL or upload is ever simulated.
 */
export function ImageUploader({
  id,
  value,
  onChange,
  token,
  kind,
  label = "Image",
  hint = "Upload a JPEG, PNG, WebP or GIF up to 5 MB to ImgBB, or paste an https image URL. Leave blank to use local crop photography.",
  disabled = false,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (!ALLOWED_TYPES.includes(file.type)) {
      const message = "Only JPEG, PNG, WebP or GIF images are allowed.";
      setError(message);
      toast.error(message);
      return;
    }
    if (file.size > MAX_BYTES) {
      const message = "Image must be 5 MB or smaller.";
      setError(message);
      toast.error(message);
      return;
    }
    if (!token) {
      const message = "Your session token is missing. Please log in again.";
      setError(message);
      toast.error(message);
      return;
    }
    setUploading(true);
    try {
      const uploaded = await uploadImage(file, kind, token);
      onChange(uploaded.displayUrl || uploaded.url);
      toast.success("Image uploaded to ImgBB");
    } catch (uploadError) {
      const message =
        uploadError instanceof ApiClientError
          ? uploadError.message
          : "Could not upload the image. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={`${id}-url`}>{label}</Label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl border border-brand-line bg-brand-cream-deep">
          {isPreviewable(value) ? (
            <Image
              src={value.trim()}
              alt="Selected image preview"
              fill
              unoptimized
              sizes="80px"
              className="object-cover"
            />
          ) : (
            <span className="flex h-full items-center justify-center text-brand-muted">
              <ImageIcon className="size-6" aria-hidden />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <Input
            id={`${id}-url`}
            type="url"
            inputMode="url"
            placeholder="https://i.ibb.co/... or leave blank"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            disabled={disabled || uploading}
          />
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor={`${id}-file`}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-brand-line-strong bg-white px-3.5 text-sm font-semibold text-brand-forest shadow-soft transition-colors hover:border-brand-leaf/50 hover:bg-brand-leaf-soft/60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
              aria-disabled={uploading || disabled || !token}
            >
              {uploading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              ) : (
                <UploadCloud className="size-4" aria-hidden />
              )}
              {uploading ? "Uploading..." : "Upload image"}
            </label>
            <input
              id={`${id}-file`}
              type="file"
              accept={ALLOWED_TYPES.join(",")}
              className="sr-only"
              disabled={uploading || disabled || !token}
              onChange={(event) => {
                const input = event.currentTarget;
                const file = input.files?.[0];
                input.value = "";
                void handleFile(file);
              }}
            />
            {value.trim() !== "" && (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setError(null);
                }}
                disabled={uploading || disabled}
                className="cursor-pointer text-xs font-semibold text-brand-muted underline-offset-4 hover:text-brand-forest hover:underline disabled:cursor-not-allowed disabled:opacity-50"
              >
                Remove image
              </button>
            )}
          </div>
        </div>
      </div>
      {error ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : (
        <p className="text-xs leading-relaxed text-brand-muted">{hint}</p>
      )}
    </div>
  );
}
