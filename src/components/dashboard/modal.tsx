"use client";

import { useEffect, useId } from "react";
import { AlertTriangle, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ModalProps {
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
  /** Tailwind max-width class. */
  size?: "sm" | "md" | "lg";
  testId?: string;
}

const SIZE_CLASSES: Record<NonNullable<ModalProps["size"]>, string> = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-3xl",
};

/** Accessible dashboard modal: Escape/backdrop close, scroll lock and focusable panel. */
export function Modal({ title, description, onClose, children, size = "md", testId }: ModalProps) {
  const titleId = useId();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-brand-forest-deep/45 p-4 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-testid={testId}
        className={cn(
          "my-auto w-full overflow-hidden rounded-[1.75rem] border border-brand-line bg-white shadow-lift",
          SIZE_CLASSES[size],
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-brand-line bg-brand-cream/60 px-5 py-4 sm:px-6">
          <div>
            <h2 id={titleId} className="font-display text-xl font-semibold text-brand-forest sm:text-2xl">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-xs leading-relaxed text-brand-muted sm:text-sm">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-brand-line bg-white text-brand-forest transition-colors hover:bg-brand-leaf-soft"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
        <div className="max-h-[calc(100vh-11rem)] overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
      </div>
    </div>
  );
}

interface ConfirmDialogProps {
  title: string;
  description: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "danger" | "default";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  testId?: string;
}

/** Confirmation modal used for destructive / irreversible dashboard actions. */
export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  cancelLabel = "Keep it",
  tone = "danger",
  loading = false,
  onConfirm,
  onCancel,
  testId,
}: ConfirmDialogProps) {
  return (
    <Modal title={title} onClose={loading ? () => undefined : onCancel} size="sm" testId={testId}>
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-2xl",
            tone === "danger" ? "bg-brand-clay/10 text-brand-clay" : "bg-brand-gold-soft text-brand-forest",
          )}
        >
          <AlertTriangle className="size-5" aria-hidden />
        </span>
        <div className="text-sm leading-relaxed text-brand-muted">{description}</div>
      </div>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" className="rounded-full" onClick={onCancel} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button
          type="button"
          variant={tone === "danger" ? "destructive" : "default"}
          className="rounded-full"
          onClick={onConfirm}
          disabled={loading}
        >
          {loading && <Loader2 className="animate-spin" aria-hidden />}
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
