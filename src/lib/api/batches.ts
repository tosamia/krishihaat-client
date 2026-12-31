import { apiFetch } from "@/lib/api/client";
import type {
  Batch,
  BatchListData,
  BatchSort,
  CreateOrderInput,
  LatestBatchesData,
  Order,
} from "@/types/api";

export interface BatchQuery {
  search?: string;
  category?: string;
  district?: string;
  sort?: BatchSort;
  page?: number;
  limit?: number;
}

/** GET /api/batches — server-side search, filters, sort and pagination. */
export async function getBatches(
  query: BatchQuery = {},
  signal?: AbortSignal,
): Promise<BatchListData> {
  const params = new URLSearchParams();
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.category?.trim()) params.set("category", query.category.trim());
  if (query.district?.trim()) params.set("district", query.district.trim());
  if (query.sort) params.set("sort", query.sort);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));

  const qs = params.toString();
  const response = await apiFetch<BatchListData>(`/batches${qs ? `?${qs}` : ""}`, {
    signal,
  });
  return response.data;
}

/** GET /api/batches/latest — latest open batches with availableKg > 0. */
export async function getLatestBatches(
  limit = 6,
  signal?: AbortSignal,
): Promise<Batch[]> {
  const response = await apiFetch<LatestBatchesData>(`/batches/latest?limit=${limit}`, {
    signal,
  });
  return response.data.batches;
}

/** GET /api/batches/:id — single batch detail. */
export async function getBatch(id: string, signal?: AbortSignal): Promise<Batch> {
  const response = await apiFetch<Batch>(`/batches/${encodeURIComponent(id)}`, {
    signal,
  });
  return response.data;
}

/** POST /api/orders — creates a pending/unpaid pre-order (server totals). */
export async function createOrder(input: CreateOrderInput, token: string): Promise<Order> {
  const response = await apiFetch<Order>("/orders", {
    method: "POST",
    json: input,
    token,
  });
  return response.data;
}
