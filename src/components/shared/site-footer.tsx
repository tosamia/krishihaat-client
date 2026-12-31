import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { SITE_CONFIG } from "@/constants/site";
import { CROP_CATEGORIES } from "@/types/api";
import { Container } from "./container";
import { Logo } from "./logo";
import { PlatformStatus } from "./platform-status";

const PLATFORM_FEATURES = [
  "Verified farmer groups",
  "Harvest pre-orders in kg",
  "Live stock tracking",
  "SSLCommerz sandbox ready",
] as const;

function XLogo({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
    </svg>
  );
}

/** Dark forest footer with brand blurb, quick links, categories, contact info, X logo and live status. */
export function SiteFooter() {
  const year = SITE_CONFIG.launchedYear;

  return (
    <footer className="relative mt-auto overflow-hidden bg-brand-forest text-brand-paper">
      <div aria-hidden className="tilled-rows pointer-events-none absolute inset-0" />
      <div aria-hidden className="noise-overlay pointer-events-none absolute inset-0" />

      <Container className="relative py-14 sm:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.2fr_0.7fr_0.9fr_0.9fr] lg:gap-12">
          <div>
            <Logo tone="onDark" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-brand-paper/70">
              Pre-order tomorrow&apos;s harvest today. Verified farmer groups sell upcoming
              harvests directly to families before they are picked, with secure BDT payments and
              delivery after harvest day.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-3.5 py-1.5 text-[0.7rem] font-medium tracking-wide text-brand-paper/75">
              <span className="size-1.5 rounded-full bg-brand-gold" aria-hidden />
              {SITE_CONFIG.category}
            </div>
          </div>

          <nav aria-label="Footer">
            <h3 className="text-xs font-semibold tracking-[0.16em] text-brand-gold uppercase">
              Quick links
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              {SITE_CONFIG.footerExplore.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-brand-paper/75 transition-colors hover:text-brand-paper"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.16em] text-brand-gold uppercase">
              Crop categories
            </h3>
            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm text-brand-paper/75">
              {CROP_CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    href={`/batches?category=${encodeURIComponent(category)}`}
                    className="transition-colors hover:text-brand-paper"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-[0.16em] text-brand-gold uppercase">
              Contact
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm text-brand-paper/75">
              <li>
                <a
                  href={`mailto:${SITE_CONFIG.contact.email}`}
                  className="transition-colors hover:text-brand-paper"
                >
                  {SITE_CONFIG.contact.email}
                </a>
              </li>
              <li>{SITE_CONFIG.contact.phone}</li>
              <li>{SITE_CONFIG.contact.address}</li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              {PLATFORM_FEATURES.map((item) => (
                <Badge
                  key={item}
                  variant="ghost"
                  className="h-auto rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-[0.68rem] font-medium text-brand-paper/80"
                >
                  {item}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <div className="dashed-rule my-9 opacity-25" />

        <div className="flex flex-col gap-4 text-xs text-brand-paper/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {SITE_CONFIG.name}. Grown with care for farmers and the families they feed.
          </p>
          <div className="flex flex-col gap-3 sm:items-end">
            <div className="flex items-center gap-3">
              <a
                href={SITE_CONFIG.socials[0].href}
                target="_blank"
                rel="noreferrer"
                aria-label="KrishiHaat on X"
                className="inline-flex size-8 items-center justify-center rounded-full border border-white/15 bg-white/5 text-brand-paper transition-colors hover:bg-white/15"
              >
                <XLogo />
              </a>
              <Link href="/batches" className="transition-colors hover:text-brand-paper">
                Harvest Batches
              </Link>
              <Link href="/about" className="transition-colors hover:text-brand-paper">
                About
              </Link>
            </div>
            <PlatformStatus tone="dark" />
          </div>
        </div>
      </Container>
    </footer>
  );
}
