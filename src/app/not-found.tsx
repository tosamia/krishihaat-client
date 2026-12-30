import Link from "next/link";
import { ArrowLeft, Wheat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/shared/container";

export default function NotFound() {
  return (
    <div className="flex flex-1 items-center justify-center py-28">
      <Container className="flex justify-center">
        <div className="w-full max-w-lg rounded-[2rem] border border-brand-line bg-white p-8 text-center shadow-card sm:p-10">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-leaf-soft text-brand-forest">
            <Wheat aria-hidden className="size-7" />
          </span>
          <p className="mt-6 text-[0.68rem] font-semibold tracking-[0.18em] text-brand-leaf-deep uppercase">
            Error 404
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-brand-forest">
            This field hasn&rsquo;t been planted yet
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-brand-muted">
            The page you are looking for may have moved or does not exist. Head back to the
            KrishiHaat home page to see how harvest pre-ordering works.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button asChild className="rounded-full">
              <Link href="/">
                <ArrowLeft aria-hidden />
                Back to home
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/#how-it-works">See how it works</Link>
            </Button>
          </div>
        </div>
      </Container>
    </div>
  );
}
