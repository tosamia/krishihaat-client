import { publicEnv } from "@/lib/env";

/** Standard KrishiHaat API success envelope. */
export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

/** Standard KrishiHaat API error envelope. */
export interface ApiFailure {
  success: false;
  message: string;
  code: string;
  details?: unknown;
}

export type ApiResult<T> = ApiSuccess<T> | ApiFailure;

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(status: number, body: ApiFailure) {
    super(body.message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = body.code;
    this.details = body.details;
  }
}

interface ApiFetchOptions extends Omit<RequestInit, "body"> {
  /** JSON-serializable request body. */
  json?: unknown;
  /** Multipart form body (browser sets the boundary header automatically). */
  formData?: FormData;
  /** Access token for protected routes (Phase 02+). */
  token?: string;
}

/**
 * Typed fetch wrapper for the KrishiHaat Express API.
 * - Resolves URLs against NEXT_PUBLIC_API_URL.
 * - Sends cookies for BetterAuth session fallback.
 * - Throws ApiClientError for non-2xx responses or malformed envelopes.
 */
export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<ApiSuccess<T>> {
  const { json, formData, token, headers, ...init } = options;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  const response = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}${normalizedPath}`, {
    ...init,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    ...(json !== undefined ? { body: JSON.stringify(json) } : {}),
    ...(formData !== undefined ? { body: formData } : {}),
  });

  let body: ApiResult<T> | null = null;
  try {
    body = (await response.json()) as ApiResult<T>;
  } catch {
    body = null;
  }

  if (!body || typeof body !== "object" || !("success" in body)) {
    throw new ApiClientError(response.status, {
      success: false,
      message: "The server returned an unexpected response.",
      code: "INVALID_RESPONSE",
    });
  }

  if (!response.ok || !body.success) {
    const failure: ApiFailure =
      body.success === false
        ? body
        : {
            success: false,
            message: "Request failed.",
            code: "REQUEST_FAILED",
          };
    throw new ApiClientError(response.status, failure);
  }

  return body;
}
