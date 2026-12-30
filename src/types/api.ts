import type { ApiSuccess } from "@/lib/api/client";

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
