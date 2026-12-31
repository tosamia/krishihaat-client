import type { ApiSuccess } from "@/lib/api/client";
import type { UserRole } from "@/lib/auth/types";

/** Shape of GET /api/health (Phase 01). Mirrors the server HealthReport. */
export interface HealthReport {
  service: string;
  version: string;
  status: "ok" | "degraded";
  environment: string;
  database: {
    status: "connected" | "disconnected";
    name: string;
    mongooseState: string;
  };
  collections: {
    application: string[];
    mongooseModels: string[];
  };
  uptimeSeconds: number;
  timestamp: string;
}

export type HealthResponse = ApiSuccess<HealthReport>;

/** Official crop categories (shared by crops and harvest batches). */
export const CROP_CATEGORIES = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
] as const;

export type CropCategory = (typeof CROP_CATEGORIES)[number];

export type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled";

/** Serialized harvest batch returned by GET /api/batches and /api/batches/:id. */
export interface Batch {
  id: string;
  cropId: string;
  cropName: string;
  category: CropCategory;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  soldKg: number;
  isSoldOut: boolean;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: BatchStatus;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
  createdAt: string;
}

/** GET /api/batches response data (Challenge 1 + Challenge 3). */
export interface BatchListData {
  batches: Batch[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** GET /api/batches/latest response data. */
export interface LatestBatchesData {
  batches: Batch[];
}

export type BatchSort = "price-asc" | "price-desc" | "harvest-soonest";

export const BATCH_SORT_OPTIONS: { value: BatchSort; label: string }[] = [
  { value: "harvest-soonest", label: "Harvest date: soonest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "dispatched"
  | "delivered"
  | "failed"
  | "cancelled";

export type OrderPaymentStatus = "unpaid" | "paid" | "refund_pending";

/** Serialized order returned by POST /api/orders and GET /api/orders/my. */
export interface Order {
  id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  image: string;
  harvestDate: string;
  operatorEmail: string;
  farmName: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: OrderPaymentStatus;
  tranId: string;
  createdAt: string;
}

/** POST /api/payments/init response data — hosted SSLCommerz sandbox checkout. */
export interface PaymentInitResult {
  gatewayUrl: string;
  tranId: string;
  amount: number;
  currency: "BDT";
}

export type PaymentRecordStatus = "VALID" | "FAILED" | "CANCELLED";

/** Serialized payment transaction returned by GET /api/payments/order/:tranId. */
export interface PaymentSummary {
  id: string;
  orderId: string;
  batchId: string;
  tranId: string;
  valId: string;
  amount: number;
  currency: "BDT";
  status: PaymentRecordStatus;
  cardType: string;
  buyerEmail: string;
  operatorEmail: string;
  cropName: string;
  createdAt: string;
}

/** GET /api/payments/order/:tranId response data (buyer-owned). */
export interface PaymentResultData {
  order: Order;
  payment: PaymentSummary | null;
}

export interface CreateOrderInput {
  batchId: string;
  quantityKg: number;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
}

/** Live, orderable harvest snapshot returned by the Gemini Harvest Assistant. */
export interface AiRecommendedBatch {
  id: string;
  title: string;
  cropName: string;
  category: CropCategory;
  farmName: string;
  district: string;
  harvestDate: string;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
}

/** POST /api/ai/harvest-assistant response data (buyer-only). */
export interface AiHarvestAssistantData {
  answer: string;
  recommendedBatches: AiRecommendedBatch[];
  followUpQuestions: string[];
  model: string;
  context: {
    openBatches: number;
    activeCrops: number;
    snapshotAt: string;
  };
  askedBy: {
    name: string;
    role: UserRole;
  };
}

export interface AiHistoryMessage {
  role: "user" | "assistant";
  content: string;
}
