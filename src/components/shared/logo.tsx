import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  /** Visual context the logo sits on. */
  tone?: "onLight" | "onDark";
  /** Hide the wordmark and show only the mark (e.g. compact mobile bars). */
  markOnly?: boolean;
  className?: string;
}

/**
 * KrishiHaat identity: a rising sun over a young leaf inside a forest tile.
 * The "Haat" wordmark shifts from leaf green (on light) to harvest gold (on dark).
 */
export function Logo({ tone = "onLight", markOnly = false, className }: LogoProps) {
  const onDark = tone === "onDark";

  return (
    <Link
      href="/"
      aria-label="KrishiHaat — home"
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-brand-leaf/40",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-[0.85rem] shadow-soft transition-transform duration-300 group-hover:-rotate-3",
          onDark ? "bg-brand-cream" : "bg-brand-forest",
        )}
      >
        <svg viewBox="0 0 40 40" className="size-10" role="presentation" focusable="false">
          <rect width="40" height="40" rx="13" fill={onDark ? "#FAF7EF" : "#163D28"} />
          <circle cx="27.5" cy="12.5" r="5.2" fill="#F4B942" />
          <path
            d="M8.5 31c.2-8.6 5.8-14.4 14.4-15.6.4 8.3-4.7 14.6-14.4 15.6Z"
            fill={onDark ? "#163D28" : "#EAF1E1"}
          />
          <path
            d="M8.8 31.2c3.4-6.6 8.1-10.6 13.6-14.2"
            fill="none"
            stroke="#659447"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M13.6 26.4c1.5-.2 2.9-.1 4.3.4M16.2 23.4c1.4-.3 2.7-.3 4 .1"
            fill="none"
            stroke={onDark ? "#FAF7EF" : "#659447"}
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.7"
          />
        </svg>
      </span>
      {!markOnly && (
        <span
          className={cn(
            "font-display text-[1.45rem] leading-none font-semibold tracking-[-0.035em]",
            onDark ? "text-brand-cream" : "text-brand-forest",
          )}
        >
          Krishi
          <span className={cn("italic", onDark ? "text-brand-gold" : "text-brand-leaf-deep")}>
            Haat
          </span>
        </span>
      )}
    </Link>
  );
}
