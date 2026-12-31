import { publicEnv } from "@/lib/env";
import { apiFetch } from "@/lib/api/client";
import type { Batch, Order } from "@/types/api";
import type {
  AdminBatchesData,
  AdminPaymentsData,
  AdminStats,
  AdminUser,
  BatchOrdersData,
  BatchPayload,
  BatchTransitionTarget,
  Crop,
  CropPayload,
  OperatorStats,
  PaymentRecord,
  UploadedImage,
  UserStats,
} from "@/types/dashboard";

type QueryValue = string | number | undefined | null;

function buildQuery(params: Record<string, QueryValue>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    const text = String(value).trim();
    if (text) search.set(key, text);
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

function auth(token: string) {
  return { token };
}

/* ------------------------------ Buyer ---------------------------------- */

export async function getUserStats(token: string, signal?: AbortSignal): Promise<UserStats> {
  const response = await apiFetch<UserStats>("/user/stats", { ...auth(token), signal });
  return response.data;
}

export async function getMyOrders(
  token: string,
  filters: { status?: string; paymentStatus?: string } = {},
  signal?: AbortSignal,
): Promise<Order[]> {
  const response = await apiFetch<Order[]>(`/orders/my${buildQuery(filters)}`, {
    ...auth(token),
    signal,
  });
  return response.data;
}

export async function getMyPayments(
  token: string,
  filters: { status?: string } = {},
  signal?: AbortSignal,
): Promise<PaymentRecord[]> {
  const response = await apiFetch<PaymentRecord[]>(`/payments/my${buildQuery(filters)}`, {
    ...auth(token),
    signal,
  });
  return response.data;
}

/* ----------------------------- Operator -------------------------------- */

export async function getOperatorStats(token: string, signal?: AbortSignal): Promise<OperatorStats> {
  const response = await apiFetch<OperatorStats>("/operator/stats", { ...auth(token), signal });
  return response.data;
}

export async function getMyBatches(
  token: string,
  filters: { status?: string } = {},
  signal?: AbortSignal,
): Promise<Batch[]> {
  const response = await apiFetch<Batch[]>(`/batches/my${buildQuery(filters)}`, {
    ...auth(token),
    signal,
  });
  return response.data;
}

export async function createBatch(input: BatchPayload, token: string): Promise<Batch> {
  const response = await apiFetch<Batch>("/batches", {
    method: "POST",
    json: input,
    ...auth(token),
  });
  return response.data;
}

export async function updateBatch(
  id: string,
  input: BatchPayload,
  token: string,
): Promise<Batch> {
  const response = await apiFetch<Batch>(`/batches/${encodeURIComponent(id)}`, {
    method: "PATCH",
    json: input,
    ...auth(token),
  });
  return response.data;
}

export async function deleteBatch(id: string, token: string): Promise<Batch> {
  const response = await apiFetch<Batch>(`/batches/${encodeURIComponent(id)}`, {
    method: "DELETE",
    ...auth(token),
  });
  return response.data;
}

export async function transitionBatchStatus(
  id: string,
  status: BatchTransitionTarget,
  token: string,
): Promise<Batch> {
  const response = await apiFetch<Batch>(`/batches/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    json: { status },
    ...auth(token),
  });
  return response.data;
}

export async function getBatchOrders(
  id: string,
  token: string,
  filters: { status?: string; paymentStatus?: string } = {},
  signal?: AbortSignal,
): Promise<BatchOrdersData> {
  const response = await apiFetch<BatchOrdersData>(
    `/batches/${encodeURIComponent(id)}/orders${buildQuery(filters)}`,
    { ...auth(token), signal },
  );
  return response.data;
}

/* ------------------------------- Crops --------------------------------- */

export async function getAdminCrops(token: string, signal?: AbortSignal): Promise<Crop[]> {
  const response = await apiFetch<Crop[]>("/admin/crops", { ...auth(token), signal });
  return response.data;
}

export async function getActiveCrops(signal?: AbortSignal): Promise<Crop[]> {
  const response = await apiFetch<Crop[]>("/crops", { signal });
  return response.data;
}

export async function createCrop(input: CropPayload, token: string): Promise<Crop> {
  const response = await apiFetch<Crop>("/crops", {
    method: "POST",
    json: input,
    ...auth(token),
  });
  return response.data;
}

export async function updateCrop(
  id: string,
  input: Partial<CropPayload>,
  token: string,
): Promise<Crop> {
  const response = await apiFetch<Crop>(`/crops/${encodeURIComponent(id)}`, {
    method: "PATCH",
    json: input,
    ...auth(token),
  });
  return response.data;
}

export async function deleteCrop(id: string, token: string): Promise<Crop> {
  const response = await apiFetch<Crop>(`/crops/${encodeURIComponent(id)}`, {
    method: "DELETE",
    ...auth(token),
  });
  return response.data;
}

/* ------------------------------- Admin --------------------------------- */

export async function getAdminStats(token: string, signal?: AbortSignal): Promise<AdminStats> {
  const response = await apiFetch<AdminStats>("/admin/stats", { ...auth(token), signal });
  return response.data;
}

export async function getAdminUsers(
  token: string,
  filters: { role?: string } = {},
  signal?: AbortSignal,
): Promise<AdminUser[]> {
  const response = await apiFetch<AdminUser[]>(`/admin/users${buildQuery(filters)}`, {
    ...auth(token),
    signal,
  });
  return response.data;
}

export async function setOperatorVerification(
  id: string,
  isVerified: boolean,
  token: string,
): Promise<AdminUser> {
  const response = await apiFetch<AdminUser>(
    `/admin/users/${encodeURIComponent(id)}/verify`,
    { method: "PATCH", json: { isVerified }, ...auth(token) },
  );
  return response.data;
}

export async function getAdminBatches(
  token: string,
  filters: { status?: string; category?: string; district?: string; search?: string } = {},
  signal?: AbortSignal,
): Promise<AdminBatchesData> {
  const response = await apiFetch<AdminBatchesData>(`/admin/batches${buildQuery(filters)}`, {
    ...auth(token),
    signal,
  });
  return response.data;
}

export async function getAdminPayments(
  token: string,
  filters: { status?: string; tranId?: string } = {},
  signal?: AbortSignal,
): Promise<AdminPaymentsData> {
  const response = await apiFetch<AdminPaymentsData>(`/admin/payments${buildQuery(filters)}`, {
    ...auth(token),
    signal,
  });
  return response.data;
}

/* ------------------------------ Uploads -------------------------------- */

export async function uploadImage(
  file: File,
  type: "crop" | "batch" | "profile",
  token: string,
): Promise<UploadedImage> {
  const formData = new FormData();
  formData.append("image", file);
  formData.append("type", type);
  const response = await apiFetch<UploadedImage>("/uploads/image", {
    method: "POST",
    formData,
    ...auth(token),
  });
  return response.data;
}

/** Invoices are binary, outside the JSON API envelope. */
export async function downloadInvoice(token: string, id: string) {
  const response = await fetch(
    `${publicEnv.NEXT_PUBLIC_API_URL}/orders/${encodeURIComponent(id)}/invoice`,
    { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" },
  );
  if (!response.ok || !response.headers.get("content-type")?.startsWith("application/pdf")) {
    throw new Error("Invoice unavailable");
  }
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = `KrishiHaat-${id}.pdf`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
