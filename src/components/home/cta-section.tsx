import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/shared/container";
import { PlatformStatus } from "@/components/shared/platform-status";
import { Reveal } from "@/components/shared/reveal";

const PRE_ORDER_PROMISES = [
  "Verified farmer groups and admin-approved harvest batches",
  "Transparent BDT pricing with no hidden middlemen",
  "Pre-order in kilograms with live stock visibility",
  "Server-validated SSLCommerz sandbox payments before confirmation",
] as const;

/** Closing forest band with the wheat-field photo and live platform status. */
export function CtaSection() {
  return (
    <section id="join" className="scroll-mt-24 pt-2 pb-20 sm:pb-28">
      <Container>
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[2.5rem] bg-brand-forest text-brand-cream shadow-lift">
            <Image
              src="/images/wheat-harvest.jpg"
              alt=""
              aria-hidden
              fill
              sizes="(min-width: 1200px) 1200px, 100vw"
              className="-z-20 object-cover object-center opacity-50"
            />
            <div
              aria-hidden
              className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-forest via-brand-forest/92 to-brand-forest/35"
            />
            <div aria-hidden className="noise-overlay absolute inset-0 -z-10" />

            <div className="relative grid gap-10 px-6 py-12 sm:px-10 sm:py-16 lg:grid-cols-[1.12fr_0.88fr] lg:items-center lg:gap-12 lg:px-14 lg:py-20">
              <div>
                <span className="eyebrow eyebrow-on-dark">Join the harvest</span>
                <h2 className="mt-4 max-w-xl font-display text-[2.1rem] leading-[1.06] font-semibold tracking-[-0.03em] text-brand-cream sm:text-[2.6rem] lg:text-[2.95rem]">
                  Reserve your share of the season.
                </h2>
                <p className="mt-4 max-w-lg text-[0.98rem] leading-[1.75] text-brand-cream/75">
                  Browse open harvest batches and pre-order in minutes. Are you a farmer group?
                  Register your farm, get verified by our team and publish your next harvest
                  before it is picked.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Button asChild size="lg" variant="harvest" className="rounded-full px-6">
                    <Link href="/batches">
                      Browse Harvests
                      <ArrowUpRight
                        aria-hidden
                        className="transition-transform duration-300 group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5"
                      />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="ghost"
                    className="rounded-full px-5 text-brand-cream hover:bg-white/10 hover:text-brand-cream"
                  >
                    <Link href="/register">Sell Your Harvest</Link>
                  </Button>
                </div>
              </div>

              <div className="rounded-[1.75rem] border border-white/12 bg-brand-forest-deep/60 p-6 backdrop-blur-md sm:p-7">
                <p className="text-[0.68rem] font-semibold tracking-[0.18em] text-brand-gold uppercase">
                  What every pre-order gets
                </p>
                <ul className="mt-5 space-y-3.5">
                  {PRE_ORDER_PROMISES.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-[0.9rem] leading-snug text-brand-cream/85"
                    >
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-gold/20 text-brand-gold">
                        <Check aria-hidden className="size-3" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <div aria-hidden className="dashed-rule my-5 opacity-30" />
                <PlatformStatus tone="dark" />
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
