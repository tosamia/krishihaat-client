import Image from "next/image";
import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { FAMILY_PANEL, FARMER_PANEL, type AudiencePanel } from "@/constants/content";
import { cn } from "@/lib/utils";

interface PanelProps {
  panel: AudiencePanel;
  id: string;
  dark?: boolean;
}

function AudienceCard({ panel, id, dark = false }: PanelProps) {
  return (
    <article
      id={id}
      className={cn(
        "group flex scroll-mt-28 flex-col overflow-hidden rounded-[2.25rem] border shadow-card",
        dark ? "border-brand-forest-deep bg-brand-forest text-brand-paper" : "border-brand-line bg-white",
      )}
    >
      <div className="relative m-2.5 overflow-hidden rounded-[1.75rem]">
        <div className="relative aspect-[16/10]">
          <Image
            src={panel.image}
            alt={panel.imageAlt}
            fill
            sizes="(min-width: 1024px) 560px, 92vw"
            className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
          />
          <div
            aria-hidden
            className={cn(
              "absolute inset-0",
              dark
                ? "bg-gradient-to-t from-brand-forest/70 via-brand-forest/10 to-transparent"
                : "bg-gradient-to-t from-brand-forest-deep/55 via-transparent to-transparent",
            )}
          />
          <span
            className={cn(
              "absolute top-4 left-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[0.7rem] font-semibold tracking-[0.14em] uppercase shadow-soft backdrop-blur",
              dark ? "bg-brand-gold text-brand-forest" : "bg-white/90 text-brand-forest",
            )}
          >
            {panel.eyebrow}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-6 pt-4 pb-7 sm:px-8 sm:pb-9">
        <h2
          className={cn(
            "max-w-md font-display text-[1.75rem] leading-[1.12] font-semibold tracking-[-0.03em] sm:text-[2.1rem]",
            dark ? "text-brand-paper" : "text-brand-forest",
          )}
        >
          {panel.title}
        </h2>
        <p
          className={cn(
            "mt-3.5 max-w-lg text-[0.95rem] leading-[1.75]",
            dark ? "text-brand-paper/75" : "text-brand-muted",
          )}
        >
          {panel.description}
        </p>

        <ul className="mt-6 space-y-3.5">
          {panel.points.map((point) => (
            <li key={point.text} className="flex items-start gap-3">
              <span
                className={cn(
                  "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full",
                  dark ? "bg-brand-gold/15 text-brand-gold" : "bg-brand-leaf-soft text-brand-leaf-deep",
                )}
              >
                <point.icon aria-hidden className="size-3.5" />
              </span>
              <span
                className={cn(
                  "text-[0.9rem] leading-relaxed",
                  dark ? "text-brand-paper/85" : "text-brand-ink/85",
                )}
              >
                {point.text}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

/** Two editorial panels: what KrishiHaat means for families and for farmers. */
export function AudienceSection() {
  return (
    <section
      id="why-krishihaat"
      aria-label="Who KrishiHaat is for"
      className="relative scroll-mt-20 border-y border-brand-line/80 bg-brand-cream-deep/60 py-16 sm:py-24"
    >
      <div
        aria-hidden
        className="field-dots pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)]"
      />
      <Container className="relative grid gap-6 lg:grid-cols-2 lg:gap-7">
        <Reveal>
          <AudienceCard panel={FAMILY_PANEL} id="for-families" />
        </Reveal>
        <Reveal delay={0.1}>
          <AudienceCard panel={FARMER_PANEL} id="for-farmers" dark />
        </Reveal>
      </Container>
    </section>
  );
}
