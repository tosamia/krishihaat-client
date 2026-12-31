import { cn } from "@/lib/utils";

export type StatusTone = "green" | "forest" | "gold" | "blue" | "clay" | "neutral";

const TONE_CLASSES: Record<StatusTone, string> = {
  green: "bg-brand-leaf-soft text-brand-leaf-deep ring-brand-leaf/25",
  forest: "bg-brand-forest text-brand-paper ring-brand-forest/20",
  gold: "bg-brand-gold-soft text-brand-forest ring-brand-gold/60",
  blue: "bg-[#e8f0f5] dark:bg-brand-sky/15 text-brand-sky ring-brand-sky/25",
  clay: "bg-brand-clay/10 text-brand-clay ring-brand-clay/25",
  neutral: "bg-brand-cream-deep text-brand-muted ring-brand-line-strong",
};

export function StatusBadge({
  label,
  tone = "neutral",
  className,
  title,
}: {
  label: string;
  tone?: StatusTone;
  className?: string;
  title?: string;
}) {
  return (
    <span
      title={title}
      className={cn(
        "inline-flex h-6 w-fit shrink-0 items-center justify-center rounded-full px-2.5 text-[0.68rem] font-semibold tracking-wide whitespace-nowrap ring-1 ring-inset",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {label}
    </span>
  );
}

const ORDER_META: Record<string, { label: string; tone: StatusTone }> = {
  pending: { label: "Pending", tone: "gold" },
  confirmed: { label: "Confirmed", tone: "green" },
  dispatched: { label: "Dispatched", tone: "blue" },
  delivered: { label: "Delivered", tone: "forest" },
  failed: { label: "Failed", tone: "clay" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

const PAYMENT_META: Record<string, { label: string; tone: StatusTone }> = {
  unpaid: { label: "Unpaid", tone: "gold" },
  paid: { label: "Paid", tone: "green" },
  refund_pending: { label: "Refund Pending", tone: "clay" },
};

const BATCH_META: Record<string, { label: string; tone: StatusTone }> = {
  open: { label: "Open", tone: "green" },
  dispatched: { label: "Dispatched", tone: "blue" },
  delivered: { label: "Delivered", tone: "forest" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

const RECORD_META: Record<string, { label: string; tone: StatusTone }> = {
  VALID: { label: "Valid", tone: "green" },
  FAILED: { label: "Failed", tone: "clay" },
  CANCELLED: { label: "Cancelled", tone: "neutral" },
};

const ROLE_META: Record<string, { label: string; tone: StatusTone }> = {
  user: { label: "Buyer", tone: "green" },
  operator: { label: "Operator", tone: "blue" },
  admin: { label: "Admin", tone: "forest" },
};

function resolveMeta(
  map: Record<string, { label: string; tone: StatusTone }>,
  value: string,
): { label: string; tone: StatusTone } {
  return map[value] ?? { label: value, tone: "neutral" };
}

export function OrderStatusBadge({ status }: { status: string }) {
  const meta = resolveMeta(ORDER_META, status);
  return <StatusBadge label={meta.label} tone={meta.tone} />;
}

export function PaymentStatusBadge({ status }: { status: string }) {
  const meta = resolveMeta(PAYMENT_META, status);
  return <StatusBadge label={meta.label} tone={meta.tone} />;
}

export function BatchStatusBadge({ status }: { status: string }) {
  const meta = resolveMeta(BATCH_META, status);
  return <StatusBadge label={meta.label} tone={meta.tone} />;
}

export function RecordStatusBadge({ status }: { status: string }) {
  const meta = resolveMeta(RECORD_META, status);
  return <StatusBadge label={meta.label} tone={meta.tone} />;
}

export function RoleBadge({ role }: { role: string }) {
  const meta = resolveMeta(ROLE_META, role);
  return <StatusBadge label={meta.label} tone={meta.tone} />;
}

export function VerificationBadge({ verified }: { verified: boolean }) {
  return (
    <StatusBadge
      label={verified ? "Verified" : "Pending verification"}
      tone={verified ? "green" : "gold"}
    />
  );
}

export function ActiveBadge({ active }: { active: boolean }) {
  return <StatusBadge label={active ? "Active" : "Inactive"} tone={active ? "green" : "neutral"} />;
}
