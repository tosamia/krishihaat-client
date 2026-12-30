import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-xl border border-brand-line-strong bg-white px-3.5 py-2 text-base shadow-[0_1px_2px_rgba(22,61,40,0.05)] transition-[border-color,box-shadow,background-color] outline-none placeholder:text-brand-muted/70 file:mr-2 file:inline-flex file:h-7 file:items-center file:rounded-lg file:border-0 file:bg-brand-leaf-soft file:px-2.5 file:text-sm file:font-semibold file:text-brand-forest focus-visible:border-brand-leaf focus-visible:ring-3 focus-visible:ring-brand-leaf/25 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-brand-cream-deep disabled:opacity-70 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
