import Link from "next/link";
import { Button } from "@/components/ui/button";

interface PlaceholderPanelProps {
  eyebrow: string;
  title: string;
  description: string;
  backHref: string;
  backLabel: string;
}

/** Honest placeholder for official dashboard routes scheduled for later phases. */
export function PlaceholderPanel({
  eyebrow,
  title,
  description,
  backHref,
  backLabel,
}: PlaceholderPanelProps) {
  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1 className="mt-1.5 font-display text-3xl font-semibold text-brand-forest sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 max-w-xl text-sm text-brand-muted">{description}</p>
      </div>
      <div className="rounded-[1.75rem] border border-dashed border-brand-line-strong bg-white/70 p-10 text-center">
        <p className="font-display text-xl font-semibold text-brand-forest">
          This workspace is ready for the next phase
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm text-brand-muted">
          The route is protected and role-checked. Its live data features will be connected as the
          corresponding API module is implemented.
        </p>
        <Button asChild variant="outline" className="mt-5 rounded-full">
          <Link href={backHref}>{backLabel}</Link>
        </Button>
      </div>
    </div>
  );
}
