"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/shared/container";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("[krishihaat-error-boundary]", error);
  }, [error]);

  return (
    <div className="flex flex-1 items-center justify-center py-28">
      <Container className="flex justify-center">
        <div className="w-full max-w-lg rounded-[2rem] border border-brand-line bg-white p-8 text-center shadow-card sm:p-10">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-gold-soft text-brand-forest">
            <Sprout aria-hidden className="size-7" />
          </span>
          <p className="mt-6 text-[0.68rem] font-semibold tracking-[0.18em] text-brand-leaf-deep uppercase">
            A small snag in the field
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-brand-forest">Something went wrong</h1>
          <p className="mt-3 text-sm leading-relaxed text-brand-muted">
            We hit an unexpected problem while loading this page. Try again, or head back to the
            KrishiHaat home page.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button onClick={() => retry()} className="rounded-full">
              <RefreshCw aria-hidden />
              Try again
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/">Back to home</Link>
            </Button>
          </div>
        </div>
      </Container>
    </div>
  );
}
