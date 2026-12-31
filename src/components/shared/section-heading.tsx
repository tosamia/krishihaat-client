import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "light" | "dark";
  className?: string;
}

/** Eyebrow + display title + lead paragraph used across landing sections. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
  className,
}: SectionHeadingProps) {
  const centered = align === "center";
  const onDark = tone === "dark";

  return (
    <div className={cn(centered && "mx-auto text-center", className)}>
      <span className={cn("eyebrow", onDark && "eyebrow-on-dark")}>{eyebrow}</span>
      <h2
        className={cn(
          "mt-4 max-w-2xl font-display text-[2rem] leading-[1.08] font-medium tracking-[-0.048em] text-balance sm:text-[2.9rem] lg:text-[3.55rem]",
          onDark ? "text-brand-paper" : "text-brand-forest",
          centered && "mx-auto",
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-5 max-w-2xl text-base leading-relaxed sm:text-[1.075rem]",
            onDark ? "text-brand-paper/75" : "text-brand-muted",
            centered && "mx-auto",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
