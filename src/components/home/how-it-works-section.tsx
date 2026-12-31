import Image from "next/image";
import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { HOW_IT_WORKS_STEPS } from "@/constants/content";

/** The official pre-order loop in four steps, paired with a field photo. */
export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="relative py-20 sm:py-28">
      <Container className="grid gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
        <div>
          <Reveal>
            <SectionHeading
              eyebrow="How it works"
              title="Four steps from soil to supper."
              description="No auctions, no mystery middlemen. Just a clear promise between the farmer group that grows your food and the people who eat it."
            />
          </Reveal>

          <Reveal delay={0.12} className="mt-9">
            <div className="relative overflow-hidden rounded-[2rem] border-[6px] border-white shadow-lift">
              <div className="relative aspect-[5/4]">
                <Image
                  src="/images/field-seedlings.jpg"
                  alt="Young green maize seedlings growing in rows in dark, freshly tilled soil"
                  fill
                  sizes="(min-width: 1024px) 440px, 92vw"
                  className="object-cover"
                />
                <div aria-hidden className="photo-vignette absolute inset-0" />
                <div className="absolute inset-x-5 bottom-5 text-brand-cream sm:inset-x-6 sm:bottom-6">
                  <span className="eyebrow eyebrow-on-dark">The harvest window</span>
                  <p className="mt-2.5 max-w-xs font-display text-[1.7rem] leading-[1.12] font-medium">
                    Sown with intent. Picked for you.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.18}>
            <p className="mt-5 flex items-start gap-2.5 text-[0.82rem] leading-relaxed text-brand-muted">
              <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-gold" />
              Every batch has a planned harvest date, a minimum order and a fixed price per kg.
              Stock only goes down after a validated payment — never oversold.
            </p>
          </Reveal>
        </div>

        <ol className="flex flex-col justify-center gap-4 sm:gap-5">
          {HOW_IT_WORKS_STEPS.map((step, index) => (
            <li key={step.number}>
              <Reveal delay={index * 0.09}>
                <article className="group relative flex gap-4 rounded-[1.75rem] border border-brand-line bg-white p-5 shadow-soft transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-brand-leaf/35 hover:shadow-lift sm:gap-5 sm:p-7">
                  <div className="flex shrink-0 flex-col items-center gap-3">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-forest text-brand-gold shadow-soft transition-transform duration-300 group-hover:-rotate-6">
                      <step.icon aria-hidden className="size-5" />
                    </span>
                    <span className="font-display text-sm font-semibold tracking-[0.08em] text-brand-leaf-deep">
                      {step.number}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display text-[1.3rem] leading-snug font-semibold text-brand-forest sm:text-[1.45rem]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[0.93rem] leading-[1.7] text-brand-muted">
                      {step.description}
                    </p>
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
