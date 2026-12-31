"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiClientError } from "@/lib/api/client";

interface ResourceSnapshot<T> {
  key: string;
  token: number;
  data?: T;
  error?: string;
  status?: number;
}

export interface ResourceResult<T> {
  data: T | undefined;
  error: string | null;
  errorStatus: number | null;
  loading: boolean;
  reload: () => void;
}

/**
 * Small client-side data loader for dashboard pages.
 *
 * The result is tagged with the request key + reload token that produced it,
 * so a new key immediately derives `loading: true` without calling setState
 * synchronously inside an effect (React Compiler safe). `load` must be stable
 * (wrap it in useCallback with its own dependencies).
 */
export function useResource<T>(
  key: string | null,
  load: (signal: AbortSignal) => Promise<T>,
): ResourceResult<T> {
  const [reloadToken, setReloadToken] = useState(0);
  const [snapshot, setSnapshot] = useState<ResourceSnapshot<T> | null>(null);

  useEffect(() => {
    if (key === null) return;
    const controller = new AbortController();
    load(controller.signal).then(
      (data) => {
        if (controller.signal.aborted) return;
        setSnapshot({ key, token: reloadToken, data });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        setSnapshot({
          key,
          token: reloadToken,
          error:
            error instanceof ApiClientError
              ? error.message
              : "We could not load this data right now. Please try again.",
          status: error instanceof ApiClientError ? error.status : undefined,
        });
      },
    );
    return () => controller.abort();
  }, [key, reloadToken, load]);

  const current =
    key !== null && snapshot && snapshot.key === key && snapshot.token === reloadToken
      ? snapshot
      : null;

  const reload = useCallback(() => setReloadToken((value) => value + 1), []);

  return {
    data: current?.data,
    error: current?.error ?? null,
    errorStatus: current?.status ?? null,
    loading: key !== null && current === null,
    reload,
  };
}
