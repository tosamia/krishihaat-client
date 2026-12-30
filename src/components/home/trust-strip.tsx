import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { TRUST_POINTS } from "@/constants/content";

/** Four grounded promises in a lifted white band under the hero. */
export function TrustStrip() {
  return (
    <section aria-label="Why pre-order with KrishiHaat" className="relative z-10 pb-6 sm:pb-10">
      <Container>
        <div className="grid gap-x-8 gap-y-7 rounded-[2rem] border border-brand-line bg-white/90 p-6 shadow-card backdrop-blur-sm sm:grid-cols-2 sm:p-8 lg:grid-cols-4">
          {TRUST_POINTS.map((point, index) => (
            <Reveal key={point.title} delay={index * 0.06} y={16}>
              <div className="flex items-start gap-3.5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-leaf-soft text-brand-forest">
                  <point.icon aria-hidden className="size-5" />
                </span>
                <div>
                  <h3 className="font-sans text-[0.95rem] font-semibold tracking-normal text-brand-forest">
                    {point.title}
                  </h3>
                  <p className="mt-1 text-[0.82rem] leading-relaxed text-brand-muted">
                    {point.description}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
