import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { PLATFORM_PILLARS } from "@/constants/content";

/** The four platform pillars (harvest integrity, payments, AI, media). */
export function PillarsSection() {
  return (
    <section id="built-for-trust" className="relative scroll-mt-24 py-20 sm:py-28">
      <Container>
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="Built for trust"
            title="Good food needs good groundwork."
            description="Four promises sit underneath every KrishiHaat pre-order, from the moment a farmer lists a batch to the day it reaches your door."
          />
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-5">
          {PLATFORM_PILLARS.map((pillar, index) => (
            <Reveal key={pillar.title} delay={index * 0.07} className="h-full">
              <article className="group flex h-full flex-col rounded-[1.75rem] border border-brand-line bg-white p-6 shadow-soft transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1.5 hover:border-brand-leaf/35 hover:shadow-lift">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-forest text-brand-gold shadow-soft transition-transform duration-300 group-hover:-rotate-6">
                    <pillar.icon aria-hidden className="size-5" />
                  </span>
                  <span className="rounded-full bg-brand-leaf-soft px-2.5 py-1 text-[0.62rem] font-semibold tracking-[0.12em] text-brand-leaf-deep uppercase">
                    {pillar.tag}
                  </span>
                </div>

                <h3 className="mt-6 font-display text-[1.35rem] leading-[1.15] font-semibold text-brand-forest">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-[0.9rem] leading-[1.7] text-brand-muted">
                  {pillar.description}
                </p>

                <div aria-hidden className="mt-auto flex items-center gap-1.5 pt-6">
                  <span className="h-1 w-6 rounded-full bg-brand-leaf" />
                  <span className="h-1 w-1.5 rounded-full bg-brand-gold" />
                  <span className="h-1 w-1.5 rounded-full bg-brand-line-strong" />
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.15}>
          <p className="mx-auto mt-9 max-w-xl text-center text-xs leading-relaxed text-brand-muted">
            Accounts, verified operator onboarding and the live harvest marketplace are open.
            Online payment through SSLCommerz sandbox and the Gemini harvest assistant are next
            in line.
          </p>
        </Reveal>
      </Container>
    </section>
  );
}
