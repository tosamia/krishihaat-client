import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { TRUST_POINTS } from "@/constants/content";

/** Four grounded promises in a lifted white band under the hero. */
export function TrustStrip() {
  return (
    <section aria-label="Why pre-order with KrishiHaat" className="trust-ribbon border-b border-brand-line bg-brand-cream">
      <Container>
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 py-7 lg:grid-cols-4 lg:gap-x-7 lg:py-9">
          {TRUST_POINTS.map((point, index) => (
            <Reveal key={point.title} delay={index * 0.06} y={16}>
              <div className="flex flex-col items-start gap-2 sm:flex-row sm:gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-leaf-soft text-brand-forest">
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
