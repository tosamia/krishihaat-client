"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BANGLADESH_DISTRICTS } from "@/constants/districts";
import { apiFetch, ApiClientError } from "@/lib/api/client";
import { ROLE_LABELS, type AuthUser } from "@/lib/auth/types";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  image: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || /^https?:\/\/\S+$/i.test(value),
      "Enter a valid image URL (http/https)",
    ),
  phone: z
    .string()
    .trim()
    .max(24)
    .refine((value) => value === "" || /^[+0-9\s-]+$/.test(value), "Enter a valid phone number"),
  district: z.string(),
  address: z.string().trim().max(240),
  farmName: z.string().trim().max(120),
});

type ProfileValues = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const { user, token, setUser } = useAuth();
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      image: "",
      phone: "",
      district: "",
      address: "",
      farmName: "",
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        name: user.name,
        image: user.image ?? "",
        phone: user.phone ?? "",
        district: user.district ?? "",
        address: user.address ?? "",
        farmName: user.farmName ?? "",
      });
    }
  }, [user, reset]);

  const watchedImage = useWatch({ control, name: "image" });
  const watchedName = useWatch({ control, name: "name" });

  if (!user) return null;

  const onSubmit = async (values: ProfileValues) => {
    if (!token) {
      toast.error("Your session token is missing. Please log in again.");
      return;
    }
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        name: values.name.trim(),
        image: values.image.trim(),
        phone: values.phone.trim(),
        district: values.district,
        address: values.address.trim(),
      };
      if (user.role === "operator") payload.farmName = values.farmName.trim();

      const response = await apiFetch<AuthUser>("/users/profile", {
        method: "PATCH",
        token,
        json: payload,
      });
      setUser((previous) => (previous ? { ...previous, ...response.data } : response.data));
      toast.success("Profile updated successfully");
      reset({
        name: response.data.name,
        image: response.data.image,
        phone: response.data.phone,
        district: response.data.district,
        address: response.data.address,
        farmName: response.data.farmName,
      });
    } catch (error) {
      toast.error(error instanceof ApiClientError ? error.message : "Could not update profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <span className="eyebrow">Account</span>
        <h1 className="mt-1.5 font-display text-3xl font-semibold text-brand-forest sm:text-4xl">
          Your profile
        </h1>
        <p className="mt-2 text-sm text-brand-muted">
          Update the details shown on your navbar and dashboard. Email and role are read-only.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 rounded-[1.75rem] border border-brand-line bg-white p-6 shadow-soft sm:p-8"
        noValidate
      >
        <div className="flex items-center gap-4">
          <UserAvatar name={watchedName || user.name} image={watchedImage} size="lg" />
          <div>
            <p className="font-semibold text-brand-forest">{user.name}</p>
            <p className="text-xs text-brand-muted">
              {ROLE_LABELS[user.role]}
              {user.role === "operator" && (user.isVerified ? " · Verified" : " · Awaiting verification")}
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="profile-name">Name</Label>
            <Input id="profile-name" aria-invalid={Boolean(errors.name)} {...register("name")} />
            {errors.name && <p className="text-xs font-medium text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-email">Email (read-only)</Label>
            <Input id="profile-email" value={user.email} readOnly disabled />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-role">Role (read-only)</Label>
            <Input id="profile-role" value={ROLE_LABELS[user.role]} readOnly disabled />
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-phone">Phone</Label>
            <Input
              id="profile-phone"
              type="tel"
              aria-invalid={Boolean(errors.phone)}
              {...register("phone")}
            />
            {errors.phone && <p className="text-xs font-medium text-destructive">{errors.phone.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="profile-district">District</Label>
            <select
              id="profile-district"
              className="h-11 w-full rounded-xl border border-brand-line-strong bg-white px-3 text-sm text-brand-forest outline-none focus-visible:border-brand-leaf focus-visible:ring-3 focus-visible:ring-brand-leaf/25"
              {...register("district")}
            >
              <option value="">Select district</option>
              {BANGLADESH_DISTRICTS.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
          </div>
          {user.role === "operator" && (
            <div className="space-y-2">
              <Label htmlFor="profile-farm">Farm / Group name</Label>
              <Input
                id="profile-farm"
                aria-invalid={Boolean(errors.farmName)}
                {...register("farmName")}
              />
              {errors.farmName && (
                <p className="text-xs font-medium text-destructive">{errors.farmName.message}</p>
              )}
            </div>
          )}
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="profile-address">
              {user.role === "operator" ? "Farm address" : "Delivery address"}
            </Label>
            <Input
              id="profile-address"
              aria-invalid={Boolean(errors.address)}
              {...register("address")}
            />
            {errors.address && (
              <p className="text-xs font-medium text-destructive">{errors.address.message}</p>
            )}
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="profile-image">Photo URL</Label>
            <Input
              id="profile-image"
              type="url"
              placeholder="https://i.ibb.co/..."
              aria-invalid={Boolean(errors.image)}
              {...register("image")}
            />
            {errors.image ? (
              <p className="text-xs font-medium text-destructive">{errors.image.message}</p>
            ) : (
              <p className="text-xs text-brand-muted">
                Paste a hosted image URL (e.g. ImgBB). Leave blank to use your initials.
              </p>
            )}
          </div>
        </div>

        <Button type="submit" className="rounded-full" disabled={saving}>
          {saving ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
          {saving ? "Saving..." : "Save changes"}
        </Button>
      </form>
    </div>
  );
}
