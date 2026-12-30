import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { SITE_CONFIG } from "@/constants/site";
import { Container } from "./container";
import { Logo } from "./logo";
import { PlatformStatus } from "./platform-status";

const UPCOMING = [
  "Harvest marketplace",
  "SSLCommerz sandbox checkout",
  "Farmer & admin dashboards",
  "Gemini crop advisory",
] as const;

/** Dark forest footer with brand blurb, anchors, roadmap tags and live status. */
export function SiteFooter() {
  const year = SITE_CONFIG.launchedYear;

  return (
    <footer className="relative mt-auto overflow-hidden bg-brand-forest text-brand-cream">
      <div aria-hidden className="tilled-rows pointer-events-none absolute inset-0" />
      <div aria-hidden className="noise-overlay pointer-events-none absolute inset-0" />

      <Container className="relative py-14 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.25fr_0.75fr_0.9fr] lg:gap-14">
          <div>
            <Logo tone="onDark" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-brand-cream/70">
              A farm-to-home harvest pre-order platform. Families reserve seasonal produce before
              it is harvested; farmers plan their harvest, get paid securely and deliver fresh
              from the field.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-3.5 py-1.5 text-[0.7rem] font-medium tracking-wide text-brand-cream/75">
              <span className="size-1.5 rounded-full bg-brand-gold" aria-hidden />
              {SITE_CONFIG.category}
            </div>
          </div>

          <nav aria-label="Footer">
            <h3 className="text-xs font-semibold tracking-[0.16em] text-brand-gold uppercase">
              Explore
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              {SITE_CONFIG.footerExplore.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-brand-cream/75 transition-colors hover:text-brand-cream"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.16em] text-brand-gold uppercase">
              Growing next
            </h3>
            <ul className="mt-5 flex flex-wrap gap-2">
              {UPCOMING.map((item) => (
                <li key={item}>
                  <Badge
                    variant="ghost"
                    className="h-auto rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-[0.72rem] font-medium text-brand-cream/80"
                  >
                    {item}
                  </Badge>
                </li>
              ))}
            </ul>
            <p className="mt-5 max-w-xs text-xs leading-relaxed text-brand-cream/55">
              KrishiHaat is currently in its foundation phase. Nothing on this site is a live
              listing or a processed payment yet.
            </p>
          </div>
        </div>

        <div className="dashed-rule my-9 opacity-25" />

        <div className="flex flex-col gap-4 text-xs text-brand-cream/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {SITE_CONFIG.name}. Grown with care for farmers and the families they feed.
          </p>
          <div className="flex flex-col gap-2 sm:items-end">
            <PlatformStatus tone="dark" />
            <p className="text-[0.68rem] text-brand-cream/45">
              Foundation build · Phase 01 · BDT (৳) · Bangladesh
            </p>
          </div>
        </div>
      </Container>
    </footer>
  );
}
