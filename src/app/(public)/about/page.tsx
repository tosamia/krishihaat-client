import Link from "next/link";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { HOW_IT_WORKS_STEPS } from "@/constants/content";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="About KrishiHaat"
          title="From the soil to your table, without the middle chain."
          description="KrishiHaat lets verified farmer groups pre-sell an upcoming harvest directly to city buyers. Pre-order in kilograms, pay securely through SSLCommerz sandbox, and follow the harvest from field to doorstep."
        />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS_STEPS.map((step) => (
            <article
              key={step.number}
              className="rounded-[1.75rem] border border-brand-line bg-white p-6 shadow-soft"
            >
              <span className="font-display text-sm font-semibold tracking-[0.1em] text-brand-leaf-deep">
                {step.number}
              </span>
              <h2 className="mt-3 font-display text-2xl font-semibold text-brand-forest">
                {step.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-brand-muted">{step.description}</p>
            </article>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap gap-3">
          <Button asChild className="rounded-full">
            <Link href="/batches">Browse Harvests</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/register">Sell Your Harvest</Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}
