import type { AuthUser } from "@/lib/auth/types";
import type { Batch, Order } from "@/types/api";

/** Serialized crop returned by /api/crops and /api/admin/crops. */
export interface Crop {
  id: string;
  name: string;
  category: string;
  image: string;
  season: string;
  description: string;
  isActive: boolean;
  createdAt: string;
}

export type PaymentRecordStatus = "VALID" | "FAILED" | "CANCELLED";

/** Serialized payment transaction returned by /api/payments/my and /api/admin/payments. */
export interface PaymentRecord {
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

export interface UserStats {
  totalOrders: number;
  activeOrders: number;
  totalKgPurchased: number;
  totalSpent: number;
}

export interface OperatorStats {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenue: number;
}

export interface RevenueByCategory {
  category: string;
  revenue: number;
  payments: number;
}

export interface OrdersByMonth {
  month: string;
  orders: number;
  amount: number;
}

export interface AdminStats {
  totalUsers: number;
  totalBuyers: number;
  totalOperators: number;
  pendingOperators: number;
  totalAdmins: number;
  totalBatches: number;
  openBatches: number;
  soldOutBatches: number;
  totalRevenue: number;
  validPayments: number;
  chartData: {
    revenueByCategory: RevenueByCategory[];
    ordersByMonth: OrdersByMonth[];
  };
}

export interface BatchOrdersData {
  batch: Batch;
  orders: Order[];
  summary: {
    totalOrders: number;
    totalKgSold: number;
    kgLeft: number;
    revenue: number;
  };
}

export interface AdminBatchesData {
  batches: Batch[];
  total: number;
}

export interface AdminPaymentsData {
  payments: PaymentRecord[];
  total: number;
  totalValidRevenue: number;
}

/** Admin user rows reuse the public AuthUser serialization. */
export type AdminUser = AuthUser;

export interface UploadedImage {
  url: string;
  displayUrl: string;
  thumb: string;
  deleteUrl: string;
  type: "crop" | "batch" | "profile";
}

/** Payload for POST /api/batches (create) and PATCH /api/batches/:id (edit). */
export interface BatchPayload {
  cropId?: string;
  title?: string;
  description?: string;
  image?: string;
  district?: string;
  harvestDate?: string;
  totalKg?: number;
  pricePerKg?: number;
  minOrderKg?: number;
  deliveryCharge?: number;
}

export type BatchTransitionTarget = "dispatched" | "delivered" | "cancelled";

export interface CropPayload {
  name: string;
  category: string;
  image: string;
  season: string;
  description: string;
  isActive: boolean;
}
