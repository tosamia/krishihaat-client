"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarX,
  Loader2,
  Lock,
  LogIn,
  PackageX,
  ShieldCheck,
  ShoppingBasket,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { BANGLADESH_DISTRICTS } from "@/constants/districts";
import { ApiClientError } from "@/lib/api/client";
import { createOrder } from "@/lib/api/batches";
import { initPayment } from "@/lib/api/payments";
import { ROLE_LABELS, dashboardPathForRole, type AuthUser } from "@/lib/auth/types";
import { formatBdt, formatHarvestDate, formatKg } from "@/lib/format";
import type { Batch, Order } from "@/types/api";

interface PreOrderFormProps {
  batch: Batch;
  /** Reference timestamp captured when the batch was fetched (keeps render pure). */
  now: number;
  /**
   * Called once the pending/unpaid order exists. `paymentError` is set when the
   * SSLCommerz checkout session could not be started, so the checkout panel can
   * show the honest reason and let the buyer retry.
   */
  onCreated: (order: Order, paymentError?: string | null) => void;
  /** Called when the server reports the batch state changed (sold out, closed…). */
  onBatchStale: () => void;
}

type FieldKey = "phone" | "district" | "address" | "quantity";
type FieldErrors = Partial<Record<FieldKey, string>>;

const FIELD_IDS: Record<FieldKey, string> = {
  phone: "preorder-phone",
  district: "preorder-district",
  address: "preorder-address",
  quantity: "preorder-quantity",
};

const PHONE_PATTERN = /^[+0-9\s-]{6,24}$/;
const TEXTAREA_CLASS =
  "min-h-[6rem] w-full resize-y rounded-xl border border-brand-line-strong bg-white px-3.5 py-2.5 text-base shadow-[0_1px_2px_rgba(22,61,40,0.05)] transition-[border-color,box-shadow] outline-none placeholder:text-brand-muted/70 focus-visible:border-brand-leaf focus-visible:ring-3 focus-visible:ring-brand-leaf/25 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm";
const SELECT_CLASS =
  "h-11 w-full cursor-pointer appearance-none rounded-xl border border-brand-line-strong bg-white py-2 pr-9 pl-3.5 text-base shadow-[0_1px_2px_rgba(22,61,40,0.05)] transition-[border-color,box-shadow] outline-none focus-visible:border-brand-leaf focus-visible:ring-3 focus-visible:ring-brand-leaf/25 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm";

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-destructive">
      <AlertCircle aria-hidden className="mt-px size-3.5 shrink-0" />
      {message}
    </p>
  );
}

function StatusCard({
  icon,
  eyebrow,
  title,
  children,
  testId,
}: {
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  children: React.ReactNode;
  testId?: string;
}) {
  return (
    <div
      data-testid={testId}
      className="rounded-[1.9rem] border border-brand-line bg-white p-6 text-center shadow-card sm:p-7"
    >
      <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand-leaf-soft text-brand-forest">
        {icon}
      </span>
      <p className="mt-4 text-[0.66rem] font-semibold tracking-[0.16em] text-brand-leaf-deep uppercase">
        {eyebrow}
      </p>
      <h2 className="mt-1.5 font-display text-[1.55rem] leading-[1.15] font-semibold text-brand-forest">
        {title}
      </h2>
      <div className="mt-3 text-sm leading-relaxed text-brand-muted">{children}</div>
    </div>
  );
}

const PREORDER_GUIDE = [
  "Placing a pre-order saves a real order as pending and unpaid.",
  "No payment is taken on this step; SSLCommerz checkout comes next.",
  "Stock is only reserved after a verified payment, never before.",
] as const;

/**
 * Buyer-only pre-order panel. Applies availability and role gates, then mounts
 * the order form keyed by buyer + batch so its defaults stay in sync without
 * effects. Creates a real pending / unpaid order; payment is never simulated.
 */
export function PreOrderForm({ batch, now, onCreated, onBatchStale }: PreOrderFormProps) {
  const { user, token, loading: authLoading } = useAuth();

  const minOrderKg = batch.minOrderKg;
  const availableKg = batch.availableKg;
  const loginHref = `/login?next=${encodeURIComponent(`/batches/${batch.id}`)}`;
  const registerHref = `/register?next=${encodeURIComponent(`/batches/${batch.id}`)}`;

  const harvestPassed = new Date(batch.harvestDate).getTime() <= now;
  const soldOut = batch.isSoldOut || availableKg <= 0;

  // ---- Availability gates (apply to every visitor) -------------------------
  if (harvestPassed) {
    return (
      <StatusCard
        testId="preorder-closed"
        icon={<CalendarX aria-hidden className="size-5" />}
        eyebrow="Pre-orders closed"
        title="The harvest date has passed"
      >
        <p>
          This batch was scheduled to be harvested on{" "}
          <strong className="font-semibold text-brand-forest">
            {formatHarvestDate(batch.harvestDate)}
          </strong>
          . Browse other open harvests to place a pre-order.
        </p>
        <Button asChild className="mt-5 w-full rounded-full">
          <Link href="/batches">Browse open harvests</Link>
        </Button>
      </StatusCard>
    );
  }

  if (batch.status !== "open") {
    return (
      <StatusCard
        testId="preorder-closed"
        icon={<PackageX aria-hidden className="size-5" />}
        eyebrow="Pre-orders closed"
        title={
          batch.status === "cancelled"
            ? "This batch was cancelled"
            : batch.status === "dispatched"
              ? "This batch has been dispatched"
              : "This batch has been delivered"
        }
      >
        <p>
          {batch.status === "cancelled"
            ? "The farmer group cancelled this harvest batch, so it can no longer be ordered."
            : "This harvest has already left the farm, so new pre-orders are no longer accepted."}
        </p>
        <Button asChild className="mt-5 w-full rounded-full">
          <Link href="/batches">Browse open harvests</Link>
        </Button>
      </StatusCard>
    );
  }

  if (soldOut) {
    return (
      <StatusCard
        testId="preorder-sold-out"
        icon={<PackageX aria-hidden className="size-5" />}
        eyebrow="Sold out"
        title="Every kilogram has been claimed"
      >
        <p>
          This harvest is fully reserved. New pre-orders are disabled because KrishiHaat never
          oversells a batch.
        </p>
        <Button asChild className="mt-5 w-full rounded-full">
          <Link href="/batches">Browse other harvests</Link>
        </Button>
      </StatusCard>
    );
  }

  // ---- Authentication gates ------------------------------------------------
  if (authLoading) {
    return (
      <div
        data-testid="preorder-auth-loading"
        className="rounded-[1.9rem] border border-brand-line bg-white p-6 shadow-card sm:p-7"
        aria-busy="true"
      >
        <Skeleton className="h-4 w-32 rounded-full" />
        <Skeleton className="mt-3 h-8 w-3/4 rounded-xl" />
        <Skeleton className="mt-5 h-4 w-full rounded-full" />
        <Skeleton className="mt-2 h-4 w-5/6 rounded-full" />
        <Skeleton className="mt-6 h-11 w-full rounded-xl" />
      </div>
    );
  }

  if (!user) {
    return (
      <StatusCard
        testId="preorder-login-required"
        icon={<LogIn aria-hidden className="size-5" />}
        eyebrow="Buyer pre-orders"
        title="Sign in to pre-order this harvest"
      >
        <p>
          Pre-orders are tied to your KrishiHaat buyer account so you can track the order and its
          payment from your dashboard.
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <Button asChild className="w-full rounded-full">
            <Link href={loginHref}>
              <LogIn aria-hidden />
              Login to pre-order
            </Link>
          </Button>
          <Button asChild variant="outline" className="w-full rounded-full">
            <Link href={registerHref}>Create a buyer account</Link>
          </Button>
        </div>
        <p className="mt-4 text-xs text-brand-muted">
          After signing in you will return straight to this harvest.
        </p>
      </StatusCard>
    );
  }

  if (user.role !== "user") {
    return (
      <StatusCard
        testId="preorder-role-blocked"
        icon={<UserRound aria-hidden className="size-5" />}
        eyebrow="Buyer accounts only"
        title="Pre-orders are placed by buyers"
      >
        <p>
          You are signed in as{" "}
          <strong className="font-semibold text-brand-forest">
            {ROLE_LABELS[user.role]} ({user.email})
          </strong>
          . Only buyer accounts can place pre-orders. Sign in with a buyer account to reserve
          kilograms from this harvest.
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <Button asChild className="w-full rounded-full">
            <Link href={dashboardPathForRole(user.role)}>Go to my dashboard</Link>
          </Button>
          <Button asChild variant="outline" className="w-full rounded-full">
            <Link href="/batches">Keep browsing harvests</Link>
          </Button>
        </div>
      </StatusCard>
    );
  }

  if (!token) {
    return (
      <StatusCard
        testId="preorder-login-required"
        icon={<LogIn aria-hidden className="size-5" />}
        eyebrow="Session needed"
        title="Sign in again to continue"
      >
        <p>
          We could not find an active session for your buyer account. Sign in again and you will
          return straight to this harvest.
        </p>
        <Button asChild className="mt-5 w-full rounded-full">
          <Link href={loginHref}>
            <LogIn aria-hidden />
            Sign in again
          </Link>
        </Button>
      </StatusCard>
    );
  }

  const formKey = [
    user.id,
    batch.id,
    user.phone,
    user.district,
    user.address,
    String(minOrderKg),
  ].join("|");

  return (
    <PreOrderFields
      key={formKey}
      batch={batch}
      user={user}
      token={token}
      loginHref={loginHref}
      onCreated={onCreated}
      onBatchStale={onBatchStale}
    />
  );
}

interface PreOrderFieldsProps {
  batch: Batch;
  user: AuthUser;
  token: string;
  loginHref: string;
  onCreated: (order: Order, paymentError?: string | null) => void;
  onBatchStale: () => void;
}

function PreOrderFields({
  batch,
  user,
  token,
  loginHref,
  onCreated,
  onBatchStale,
}: PreOrderFieldsProps) {
  const minOrderKg = batch.minOrderKg;
  const availableKg = batch.availableKg;
  const pricePerKg = batch.pricePerKg;
  const deliveryCharge = batch.deliveryCharge;
  const profileDistrict =
    user.district && (BANGLADESH_DISTRICTS as readonly string[]).includes(user.district)
      ? user.district
      : "";

  const [phone, setPhone] = useState(user.phone ?? "");
  const [district, setDistrict] = useState(profileDistrict);
  const [address, setAddress] = useState(user.address ?? "");
  const [quantity, setQuantity] = useState(String(minOrderKg));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [authExpired, setAuthExpired] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const quantityNumber = useMemo(() => {
    if (!/^\d+$/.test(quantity.trim())) return null;
    const value = Number(quantity.trim());
    return Number.isSafeInteger(value) && value > 0 ? value : null;
  }, [quantity]);

  const quantityInRange =
    quantityNumber !== null && quantityNumber >= minOrderKg && quantityNumber <= availableKg;

  const subtotal = quantityInRange ? roundMoney(quantityNumber! * pricePerKg) : null;
  const total = subtotal !== null ? roundMoney(subtotal + deliveryCharge) : null;
  const halfQuantity = Math.floor(availableKg / 2);

  function validate(): { nextErrors: FieldErrors; quantityKg: number | null } {
    const nextErrors: FieldErrors = {};
    const trimmedPhone = phone.trim();
    const trimmedAddress = address.trim();

    if (!trimmedPhone) {
      nextErrors.phone = "Phone number is required.";
    } else if (!PHONE_PATTERN.test(trimmedPhone)) {
      nextErrors.phone = "Enter a valid phone number (6–24 digits, +, spaces or dashes).";
    }

    if (!district) {
      nextErrors.district = "Select your delivery district.";
    } else if (!(BANGLADESH_DISTRICTS as readonly string[]).includes(district)) {
      nextErrors.district = "Choose one of the 64 districts of Bangladesh.";
    }

    if (trimmedAddress.length < 5) {
      nextErrors.address = "Enter your full delivery address (at least 5 characters).";
    } else if (trimmedAddress.length > 240) {
      nextErrors.address = "Delivery address must be 240 characters or fewer.";
    }

    const rawQuantity = quantity.trim();
    const parsed = Number(rawQuantity);
    if (!rawQuantity || !Number.isFinite(parsed)) {
      nextErrors.quantity = "Enter how many kilograms you want to pre-order.";
    } else if (!Number.isInteger(parsed)) {
      nextErrors.quantity = "Quantity must be a whole number of kilograms.";
    } else if (parsed < minOrderKg) {
      nextErrors.quantity = `Minimum pre-order for this batch is ${formatKg(minOrderKg)}.`;
    } else if (parsed > availableKg) {
      nextErrors.quantity = `Only ${formatKg(availableKg)} is available for this batch.`;
    }

    return {
      nextErrors,
      quantityKg: Object.keys(nextErrors).length === 0 ? parsed : null,
    };
  }

  const clearFieldError = (field: FieldKey) => {
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const focusFirstInvalid = (nextErrors: FieldErrors) => {
    const firstKey = (Object.keys(FIELD_IDS) as FieldKey[]).find((key) => nextErrors[key]);
    if (firstKey) document.getElementById(FIELD_IDS[firstKey])?.focus();
  };

  const applyServerFieldErrors = (details: unknown): boolean => {
    if (!Array.isArray(details)) return false;
    const nextErrors: FieldErrors = {};
    const pathMap: Record<string, FieldKey> = {
      buyerPhone: "phone",
      deliveryDistrict: "district",
      deliveryAddress: "address",
      quantityKg: "quantity",
    };
    for (const detail of details) {
      if (typeof detail !== "object" || detail === null) continue;
      const { path, message } = detail as { path?: unknown; message?: unknown };
      const field = typeof path === "string" ? pathMap[path] : undefined;
      if (field && typeof message === "string" && message && !nextErrors[field]) {
        nextErrors[field] = message;
      }
    }
    if (Object.keys(nextErrors).length === 0) return false;
    setErrors((previous) => ({ ...previous, ...nextErrors }));
    return true;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitError(null);
    setAuthExpired(false);

    const { nextErrors, quantityKg } = validate();
    setErrors(nextErrors);
    if (quantityKg === null) {
      focusFirstInvalid(nextErrors);
      toast.error("Please check the highlighted fields before continuing.");
      return;
    }

    setSubmitting(true);
    try {
      const order = await createOrder(
        {
          batchId: batch.id,
          quantityKg,
          buyerPhone: phone.trim(),
          deliveryAddress: address.trim(),
          deliveryDistrict: district,
        },
        token,
      );
      // Order is now saved as pending/unpaid. Start the SSLCommerz sandbox
      // session and hand the browser over to the hosted checkout page.
      try {
        const payment = await initPayment(order.id, token);
        toast.success("Pre-order placed. Redirecting to SSLCommerz sandbox checkout…");
        onCreated(order, null);
        window.location.assign(payment.gatewayUrl);
      } catch (paymentError: unknown) {
        const message =
          paymentError instanceof ApiClientError
            ? paymentError.status === 401
              ? "Your session has expired. Sign in again to pay for this pre-order."
              : paymentError.message
            : "Your pre-order was saved, but we could not open SSLCommerz checkout. Please try again.";
        toast.error(message);
        onCreated(order, message);
      }
    } catch (error: unknown) {
      if (error instanceof ApiClientError) {
        if (error.status === 401) {
          setAuthExpired(true);
          setSubmitError("Your session has expired. Please sign in again to place your pre-order.");
          toast.error("Your session has expired. Please sign in again.");
          return;
        }
        if (error.code === "VALIDATION_ERROR" && applyServerFieldErrors(error.details)) {
          setSubmitError("Some details need attention. Please review the highlighted fields.");
          toast.error("Please review the highlighted fields.");
          return;
        }
        if (
          error.code === "BATCH_SOLD_OUT" ||
          error.code === "INSUFFICIENT_STOCK" ||
          error.code === "BATCH_NOT_OPEN" ||
          error.code === "HARVEST_DATE_PASSED"
        ) {
          setSubmitError(error.message);
          toast.error(error.message);
          onBatchStale();
          return;
        }
        setSubmitError(error.message);
        toast.error(error.message);
        return;
      }
      const message = "We could not place your pre-order right now. Please try again.";
      setSubmitError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const setQuantityValue = (value: number) => {
    setQuantity(String(value));
    clearFieldError("quantity");
  };

  return (
    <div
      data-testid="pre-order-form-card"
      className="overflow-hidden rounded-[1.9rem] border border-brand-leaf/30 bg-white shadow-lift"
    >
      <div className="relative overflow-hidden bg-brand-forest px-5 pt-5 pb-6 text-brand-paper sm:px-6">
        <div aria-hidden className="field-dots absolute inset-0 opacity-25" />
        <div className="relative">
          <span className="eyebrow eyebrow-on-dark">Pre-order</span>
          <h2 className="mt-2 font-display text-[1.65rem] leading-[1.1] font-semibold text-brand-paper">
            Reserve your kilograms
          </h2>
          <p className="mt-2 text-[0.83rem] leading-relaxed text-brand-paper/75">
            Placing a pre-order saves a pending order with your delivery details. Online payment
            through SSLCommerz checkout is completed in the next step.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-[0.78rem] font-semibold text-brand-gold">
            <span className="rounded-full border border-brand-gold/30 bg-brand-gold/10 px-3 py-1">
              {formatBdt(pricePerKg)} / kg
            </span>
            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-brand-paper/85">
              Min {formatKg(minOrderKg)}
            </span>
            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-brand-paper/85">
              {formatKg(availableKg)} available
            </span>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4 p-5 sm:p-6"
        aria-label="Pre-order form"
      >
        {submitError && (
          <div
            role="alert"
            data-testid="preorder-submit-error"
            className="flex items-start gap-2.5 rounded-2xl border border-destructive/30 bg-destructive/8 px-3.5 py-3 text-[0.82rem] leading-relaxed text-destructive"
          >
            <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-semibold">{submitError}</p>
              {authExpired && (
                <Link
                  href={loginHref}
                  className="mt-1.5 inline-flex font-semibold text-brand-forest underline underline-offset-4"
                >
                  Sign in again
                </Link>
              )}
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <Label htmlFor="preorder-name" className="mb-1.5 text-[0.8rem]">
              Buyer name
            </Label>
            <Input
              id="preorder-name"
              value={user.name}
              readOnly
              aria-readonly="true"
              tabIndex={-1}
              className="cursor-default bg-brand-cream/70 text-brand-forest"
            />
          </div>
          <div className="min-w-0">
            <Label htmlFor="preorder-email" className="mb-1.5 text-[0.8rem]">
              Buyer email
            </Label>
            <Input
              id="preorder-email"
              value={user.email}
              readOnly
              aria-readonly="true"
              tabIndex={-1}
              className="cursor-default bg-brand-cream/70 text-brand-forest"
            />
          </div>
        </div>
        <p className="-mt-1 text-[0.72rem] text-brand-muted">
          Name and email come from your account and cannot be changed here.
        </p>

        <div className="min-w-0">
          <Label htmlFor="preorder-phone" className="mb-1.5 text-[0.8rem]">
            Phone number <span className="text-destructive">*</span>
          </Label>
          <Input
            id="preorder-phone"
            name="buyerPhone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={24}
            placeholder="+880 17XX-XXXXXX"
            value={phone}
            onChange={(event) => {
              setPhone(event.target.value);
              clearFieldError("phone");
            }}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "preorder-phone-error" : undefined}
          />
          <FieldError id="preorder-phone-error" message={errors.phone} />
        </div>

        <div className="min-w-0">
          <Label htmlFor="preorder-district" className="mb-1.5 text-[0.8rem]">
            Delivery district <span className="text-destructive">*</span>
          </Label>
          <div className="relative">
            <select
              id="preorder-district"
              name="deliveryDistrict"
              value={district}
              onChange={(event) => {
                setDistrict(event.target.value);
                clearFieldError("district");
              }}
              aria-invalid={Boolean(errors.district)}
              aria-describedby={errors.district ? "preorder-district-error" : undefined}
              className={SELECT_CLASS}
            >
              <option value="">Select a district</option>
              {BANGLADESH_DISTRICTS.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
            <svg
              aria-hidden
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-brand-muted"
            >
              <path d="M5 7.5 10 12.5 15 7.5" />
            </svg>
          </div>
          <FieldError id="preorder-district-error" message={errors.district} />
        </div>

        <div className="min-w-0">
          <Label htmlFor="preorder-address" className="mb-1.5 text-[0.8rem]">
            Full delivery address <span className="text-destructive">*</span>
          </Label>
          <textarea
            id="preorder-address"
            name="deliveryAddress"
            rows={3}
            maxLength={240}
            autoComplete="street-address"
            placeholder="House / road / area, landmark"
            value={address}
            onChange={(event) => {
              setAddress(event.target.value);
              clearFieldError("address");
            }}
            aria-invalid={Boolean(errors.address)}
            aria-describedby={errors.address ? "preorder-address-error" : undefined}
            className={TEXTAREA_CLASS}
          />
          <FieldError id="preorder-address-error" message={errors.address} />
        </div>

        <div className="min-w-0">
          <div className="mb-1.5 flex items-end justify-between gap-3">
            <Label htmlFor="preorder-quantity" className="text-[0.8rem]">
              Quantity (kg) <span className="text-destructive">*</span>
            </Label>
            <span className="text-[0.72rem] text-brand-muted">
              {formatKg(minOrderKg)} min · {formatKg(availableKg)} max
            </span>
          </div>
          <Input
            id="preorder-quantity"
            name="quantityKg"
            type="number"
            inputMode="numeric"
            min={minOrderKg}
            max={availableKg}
            step={1}
            value={quantity}
            onChange={(event) => {
              setQuantity(event.target.value);
              clearFieldError("quantity");
            }}
            aria-invalid={Boolean(errors.quantity)}
            aria-describedby={errors.quantity ? "preorder-quantity-error" : "preorder-quantity-hint"}
            className="text-base font-semibold md:text-base"
          />
          <FieldError id="preorder-quantity-error" message={errors.quantity} />
          <div id="preorder-quantity-hint" className="mt-2 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setQuantityValue(minOrderKg)}
              className="cursor-pointer rounded-full border border-brand-line-strong bg-white px-3 py-1 text-xs font-semibold text-brand-forest transition-colors hover:border-brand-leaf/50 hover:bg-brand-leaf-soft/60"
            >
              Min ({formatKg(minOrderKg)})
            </button>
            {halfQuantity >= minOrderKg && halfQuantity < availableKg && (
              <button
                type="button"
                onClick={() => setQuantityValue(halfQuantity)}
                className="cursor-pointer rounded-full border border-brand-line-strong bg-white px-3 py-1 text-xs font-semibold text-brand-forest transition-colors hover:border-brand-leaf/50 hover:bg-brand-leaf-soft/60"
              >
                Half ({formatKg(halfQuantity)})
              </button>
            )}
            {availableKg > minOrderKg && (
              <button
                type="button"
                onClick={() => setQuantityValue(availableKg)}
                className="cursor-pointer rounded-full border border-brand-line-strong bg-white px-3 py-1 text-xs font-semibold text-brand-forest transition-colors hover:border-brand-leaf/50 hover:bg-brand-leaf-soft/60"
              >
                Max ({formatKg(availableKg)})
              </button>
            )}
          </div>
        </div>

        {/* Live price summary */}
        <div
          data-testid="price-summary"
          className="rounded-2xl border border-brand-line bg-brand-cream/70 p-4"
          aria-live="polite"
        >
          <p className="text-[0.66rem] font-semibold tracking-[0.15em] text-brand-muted uppercase">
            Price summary
          </p>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-brand-muted">
                {quantityInRange
                  ? `${formatKg(quantityNumber!)} × ${formatBdt(pricePerKg)}/kg`
                  : `${formatBdt(pricePerKg)} / kg`}
              </dt>
              <dd className="font-medium text-brand-forest" data-testid="order-subtotal">
                {subtotal !== null ? formatBdt(subtotal) : "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-brand-muted">Delivery charge</dt>
              <dd className="font-medium text-brand-forest" data-testid="order-delivery">
                {formatBdt(deliveryCharge)}
              </dd>
            </div>
            <div className="dashed-rule my-2" />
            <div className="flex items-center justify-between gap-3">
              <dt className="font-semibold text-brand-forest">Total payable</dt>
              <dd
                className="font-display text-[1.4rem] leading-none font-semibold text-brand-forest"
                data-testid="order-total"
              >
                {total !== null ? formatBdt(total) : "—"}
              </dd>
            </div>
          </dl>
          {!quantityInRange && (
            <p className="mt-2 text-[0.74rem] leading-relaxed text-brand-muted">
              Enter a whole number between {formatKg(minOrderKg)} and {formatKg(availableKg)} to
              see your total.
            </p>
          )}
          <p className="mt-2.5 flex items-start gap-1.5 text-[0.72rem] leading-relaxed text-brand-muted">
            <ShieldCheck aria-hidden className="mt-0.5 size-3.5 shrink-0 text-brand-leaf-deep" />
            The server recalculates the final total from the current batch price before the order
            is saved.
          </p>
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={submitting}
          data-testid="place-preorder-button"
          className="w-full rounded-full"
        >
          {submitting ? (
            <>
              <Loader2 aria-hidden className="animate-spin" />
              Placing pre-order…
            </>
          ) : (
            <>
              <ShoppingBasket aria-hidden />
              Place pre-order
            </>
          )}
        </Button>

        <p className="flex items-start justify-center gap-1.5 text-center text-[0.74rem] leading-relaxed text-brand-muted">
          <Lock aria-hidden className="mt-0.5 size-3.5 shrink-0" />
          You will not be charged yet. Secure SSLCommerz payment is completed in the next step.
        </p>

        <ul className="space-y-1.5 rounded-2xl border border-brand-line bg-brand-cream/50 p-3.5">
          {PREORDER_GUIDE.map((item) => (
            <li key={item} className="flex items-start gap-2 text-[0.74rem] leading-relaxed text-brand-muted">
              <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-gold" />
              {item}
            </li>
          ))}
        </ul>
      </form>
    </div>
  );
}
