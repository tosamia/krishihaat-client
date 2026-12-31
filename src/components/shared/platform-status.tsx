"use client";

import { useEffect, useState } from "react";
import { publicEnv } from "@/lib/env";
import { cn } from "@/lib/utils";

type Status = "checking" | "online" | "degraded" | "offline";

interface PlatformStatusProps {
  tone?: "light" | "dark";
  className?: string;
}

const COPY: Record<Status, string> = {
  checking: "Checking platform status…",
  online: "Platform API & database online",
  degraded: "Platform API reachable, database unavailable",
  offline: "Platform API is unreachable right now",
};

/**
 * Live foundation health indicator. Calls GET /api/health on mount and on
 * demand via the refresh button; never throws into the page.
 */
export function PlatformStatus({ tone = "light", className }: PlatformStatusProps) {
  const [status, setStatus] = useState<Status>("checking");
  const onDark = tone === "dark";

  useEffect(() => {
    const controller = new AbortController();

    async function checkHealth(signal: AbortSignal) {
      try {
        const response = await fetch(`${publicEnv.NEXT_PUBLIC_API_URL}/health`, {
          signal,
          cache: "no-store",
          credentials: "omit",
        });

        const payload = (await response.json().catch(() => null)) as
          | { success?: boolean; data?: { status?: string } }
          | null;

        if (!signal.aborted) {
          if (response.ok && payload?.data?.status === "ok") {
            setStatus("online");
          } else if (payload?.data?.status === "degraded") {
            setStatus("degraded");
          } else {
            setStatus("offline");
          }
        }
      } catch {
        if (!signal.aborted) {
          setStatus("offline");
        }
      }
    }

    void checkHealth(controller.signal);
    return () => controller.abort();
  }, []);

  const dotClass =
    status === "online"
      ? "bg-brand-leaf"
      : status === "degraded"
        ? "bg-brand-gold"
        : status === "offline"
          ? "bg-brand-clay"
          : "bg-brand-muted/60";

  return (
    <div
      className={cn("flex items-center gap-2.5 text-xs", className)}
      role="status"
      aria-live="polite"
    >
      <span className="relative flex size-2.5" aria-hidden>
        {status === "checking" && (
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-muted/50" />
        )}
        <span className={cn("relative inline-flex size-2.5 rounded-full", dotClass)} />
      </span>
      <span className={onDark ? "text-brand-paper/75" : "text-brand-muted"}>{COPY[status]}</span>
    </div>
  );
}
