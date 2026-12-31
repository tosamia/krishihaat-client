import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
}

/** Compact dashboard stat card foundation. */
export function StatCard({ label, value, hint, icon: Icon }: StatCardProps) {
  return (
    <article className="workspace-stat rounded-[1.5rem] border border-brand-line bg-white p-5 shadow-soft">
      <div className="flex flex-col-reverse items-start gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.08em] text-brand-muted uppercase">{label}</p>
          <p className="mt-2 font-display text-3xl font-semibold text-brand-forest">{value}</p>
          {hint && <p className="mt-1.5 text-xs text-brand-muted">{hint}</p>}
        </div>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-leaf-soft text-brand-forest">
          <Icon className="size-5" aria-hidden />
        </span>
      </div>
    </article>
  );
}
