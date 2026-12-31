"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Eye, EyeOff, Loader2, Sprout, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/auth-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { BANGLADESH_DISTRICTS } from "@/constants/districts";
import { authClient } from "@/lib/auth/client";
import { dashboardPathForRole } from "@/lib/auth/types";
import { cn } from "@/lib/utils";

const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Full name is required").max(80),
    email: z.string().trim().email("Enter a valid email address"),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[a-z]/, "Include at least one lowercase letter"),
    phone: z
      .string()
      .trim()
      .min(6, "Phone number is required")
      .max(24, "Phone number is too long")
      .regex(/^[+0-9\s-]+$/, "Enter a valid phone number"),
    district: z.string().min(1, "Select your district"),
    accountType: z.enum(["user", "operator"]),
    farmName: z.string().trim().max(120).optional(),
  })
  .superRefine((values, ctx) => {
    if (values.accountType === "operator" && (!values.farmName || values.farmName.trim().length < 2)) {
      ctx.addIssue({
        code: "custom",
        path: ["farmName"],
        message: "Farm or group name is required for operator accounts",
      });
    }
  });

type RegisterValues = z.infer<typeof registerSchema>;

function safeNextPath(raw: string | null): string | null {
  if (!raw) return null;
  if (!raw.startsWith("/") || raw.startsWith("//")) return null;
  if (raw.startsWith("/login") || raw.startsWith("/register")) return null;
  return raw;
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = safeNextPath(searchParams.get("next"));
  const { user, loading, refreshAuth, setUser } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      phone: "",
      district: "",
      accountType: "user",
      farmName: "",
    },
  });

  const accountType = useWatch({ control, name: "accountType" });

  useEffect(() => {
    if (!loading && user) {
      router.replace(nextPath ?? dashboardPathForRole(user.role));
    }
  }, [loading, user, nextPath, router]);

  const onSubmit = async (values: RegisterValues) => {
    const result = await authClient.signUp.email({
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
      phone: values.phone.trim(),
      district: values.district,
      role: values.accountType,
      farmName: values.accountType === "operator" ? values.farmName?.trim() : "",
    } as Parameters<typeof authClient.signUp.email>[0]);

    if (result.error) {
      toast.error(result.error.message ?? "Registration failed. The email may already be registered.");
      return;
    }

    const nextUser = await refreshAuth();
    if (!nextUser) {
      toast.success("Account created. Please log in.");
      router.replace("/login");
      return;
    }
    setUser(nextUser);
    toast.success(
      nextUser.role === "operator"
        ? "Account created! Your operator account is waiting for admin verification."
        : "Account created! Welcome to KrishiHaat.",
    );
    router.replace(nextPath ?? dashboardPathForRole(nextUser.role));
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-brand-leaf" aria-label="Checking session" />
      </div>
    );
  }

  return (
    <AuthShell
      title="Join KrishiHaat"
      subtitle="Create a buyer account to pre-order harvests, or register your farmer group to sell upcoming harvests."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href={nextPath ? `/login?next=${encodeURIComponent(nextPath)}` : "/login"}
            className="font-semibold text-brand-forest underline-offset-4 hover:underline"
          >
            Login
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label>Account type</Label>
          <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
            <button
              type="button"
              role="radio"
              aria-checked={accountType === "user"}
              onClick={() => setValue("accountType", "user", { shouldValidate: true })}
              className={cn(
                "cursor-pointer rounded-2xl border p-3.5 text-left transition-colors",
                accountType === "user"
                  ? "border-brand-leaf bg-brand-leaf-soft/70 ring-2 ring-brand-leaf/25"
                  : "border-brand-line bg-white hover:border-brand-leaf/40",
              )}
            >
              <span className="flex items-center gap-2 text-sm font-semibold text-brand-forest">
                <UserPlus className="size-4" aria-hidden />
                User (Buyer)
              </span>
              <span className="mt-1 block text-xs leading-snug text-brand-muted">
                Pre-order harvests in kg
              </span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={accountType === "operator"}
              onClick={() => setValue("accountType", "operator", { shouldValidate: true })}
              className={cn(
                "cursor-pointer rounded-2xl border p-3.5 text-left transition-colors",
                accountType === "operator"
                  ? "border-brand-leaf bg-brand-leaf-soft/70 ring-2 ring-brand-leaf/25"
                  : "border-brand-line bg-white hover:border-brand-leaf/40",
              )}
            >
              <span className="flex items-center gap-2 text-sm font-semibold text-brand-forest">
                <Sprout className="size-4" aria-hidden />
                Operator (Farmer group)
              </span>
              <span className="mt-1 block text-xs leading-snug text-brand-muted">
                Sell upcoming harvests
              </span>
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input
            id="name"
            autoComplete="name"
            placeholder="e.g. Ayesha Rahman"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          {errors.name && <p className="text-xs font-medium text-destructive">{errors.name.message}</p>}
        </div>

        {accountType === "operator" && (
          <div className="space-y-2">
            <Label htmlFor="farmName">Farm / Group name</Label>
            <Input
              id="farmName"
              placeholder="e.g. Barind Mango Growers"
              aria-invalid={Boolean(errors.farmName)}
              {...register("farmName")}
            />
            {errors.farmName && (
              <p className="text-xs font-medium text-destructive">{errors.farmName.message}</p>
            )}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          {errors.email && <p className="text-xs font-medium text-destructive">{errors.email.message}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder="+880 17..."
              aria-invalid={Boolean(errors.phone)}
              {...register("phone")}
            />
            {errors.phone && <p className="text-xs font-medium text-destructive">{errors.phone.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="district">District</Label>
            <select
              id="district"
              aria-invalid={Boolean(errors.district)}
              className="h-11 w-full rounded-xl border border-brand-line-strong bg-white px-3 text-sm text-brand-forest outline-none focus-visible:border-brand-leaf focus-visible:ring-3 focus-visible:ring-brand-leaf/25 aria-invalid:border-destructive"
              {...register("district")}
            >
              <option value="">Select district</option>
              {BANGLADESH_DISTRICTS.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
            {errors.district && (
              <p className="text-xs font-medium text-destructive">{errors.district.message}</p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 6 characters"
              aria-invalid={Boolean(errors.password)}
              className="pr-11"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-brand-muted transition-colors hover:text-brand-forest"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <p className="text-xs text-brand-muted">
            Use at least 6 characters with one uppercase and one lowercase letter.
          </p>
          {errors.password && (
            <p className="text-xs font-medium text-destructive">{errors.password.message}</p>
          )}
        </div>

        <Button type="submit" className="w-full rounded-full" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="animate-spin" aria-hidden /> : <UserPlus aria-hidden />}
          {isSubmitting ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20">
          <div className="mx-auto max-w-md space-y-4">
            <Skeleton className="h-10 w-1/2" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
