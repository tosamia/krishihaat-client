"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, CalendarClock, Leaf, ShieldCheck, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/shared/container";
import { HARVEST_EASE } from "@/lib/motion";

const MINI_FACTS = [
  { label: "Harvest-led", value: "Picked to order" },
  { label: "Checkout", value: "SSLCommerz sandbox" },
  { label: "Local", value: "BDT · Bangladesh" },
] as const;

const WINDOW_STEPS = [
  { label: "Pre-order", className: "bg-brand-leaf" },
  { label: "Reserved", className: "bg-brand-leaf/60" },
  { label: "Harvested", className: "bg-brand-gold" },
  { label: "Delivered", className: "bg-brand-line" },
] as const;

/** Landing hero: editorial headline, official CTAs and layered agricultural photography. */
export function HeroSection() {
  const reduceMotion = useReducedMotion();

  const entrance = (delay: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.8, delay, ease: HARVEST_EASE },
        };

  return (
    <section
      id="top"
      className="relative isolate overflow-hidden pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-20 lg:pb-20"
    >
      <div aria-hidden className="hero-glow pointer-events-none absolute inset-0 -z-10" />
      <div
        aria-hidden
        className="field-dots pointer-events-none absolute top-24 right-0 -z-10 hidden h-72 w-72 opacity-60 [mask-image:radial-gradient(circle_at_center,black,transparent_72%)] lg:block"
      />

      <Container className="grid items-center gap-14 lg:grid-cols-[1.04fr_0.96fr] lg:gap-12">
        {/* Copy */}
        <div>
          <motion.span
            {...entrance(0.05)}
            data-reveal=""
            className="inline-flex items-center gap-2.5 rounded-full border border-brand-leaf/25 bg-white/75 py-1.5 pr-4 pl-3 text-[0.7rem] font-semibold tracking-[0.13em] text-brand-forest uppercase shadow-soft"
          >
            <span className="relative flex size-2" aria-hidden>
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-leaf opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-brand-leaf" />
            </span>
            Pre-orders open · This season&rsquo;s harvest
          </motion.span>

          <motion.h1
            {...entrance(0.12)}
            data-reveal=""
            className="mt-6 font-display text-[2.6rem] leading-[1.02] font-semibold tracking-[-0.035em] text-brand-forest sm:text-[3.5rem] lg:text-[4.2rem]"
          >
            Pre-order <span className="text-brand-leaf-deep italic">this season&rsquo;s</span>{" "}
            harvest, straight from the farm.
          </motion.h1>

          <motion.p
            {...entrance(0.2)}
            data-reveal=""
            className="mt-6 max-w-xl text-base leading-[1.75] text-brand-muted sm:text-[1.075rem]"
          >
            Verified farmer groups list an upcoming harvest before it is picked. Reserve your
            kilograms at a locked BDT price, pay securely, and follow it from the soil to your
            doorstep.
          </motion.p>

          <motion.div
            {...entrance(0.28)}
            data-reveal=""
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Button asChild size="lg" className="rounded-full px-6">
              <Link href="/batches">
                Browse Harvests
                <ArrowUpRight
                  aria-hidden
                  className="transition-transform duration-300 group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5"
                />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full px-6">
              <Link href="/register">
                <Sprout aria-hidden className="text-brand-leaf-deep" />
                Sell Your Harvest
              </Link>
            </Button>
          </motion.div>

          <motion.div {...entrance(0.32)} data-reveal="" className="mt-5">
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 rounded-full px-1 text-sm font-semibold text-brand-leaf-deep underline-offset-4 transition-colors hover:text-brand-forest hover:underline"
            >
              See how pre-ordering works
              <ArrowDown aria-hidden className="size-4" />
            </a>
          </motion.div>

          <motion.dl
            {...entrance(0.38)}
            data-reveal=""
            className="mt-10 grid max-w-xl grid-cols-1 gap-x-8 gap-y-4 border-t border-brand-line pt-6 min-[420px]:grid-cols-3"
          >
            {MINI_FACTS.map((fact) => (
              <div key={fact.label}>
                <dt className="text-[0.66rem] font-semibold tracking-[0.16em] text-brand-muted uppercase">
                  {fact.label}
                </dt>
                <dd className="mt-1 font-display text-[1.05rem] leading-snug font-semibold text-brand-forest">
                  {fact.value}
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>

        {/* Layered photography */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 26 }}
          data-reveal=""
          animate={reduceMotion ? undefined : { opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.95, delay: 0.15, ease: HARVEST_EASE }}
          className="relative mx-auto w-full max-w-[520px] px-1 sm:px-4 lg:px-2"
        >
          {/* Offset paper frame */}
          <div
            aria-hidden
            className="absolute inset-x-2 top-0 hidden h-full translate-x-3 translate-y-4 rotate-[2.2deg] rounded-[2.5rem] border border-brand-forest/10 bg-brand-gold-soft/80 sm:block"
          />

          <div className="relative aspect-[5/5.4] overflow-hidden rounded-[2.3rem] border-[6px] border-white bg-brand-cream-deep shadow-lift">
            <Image
              src="/images/hero-vegetable-baskets.jpg"
              alt="Baskets of freshly harvested bitter gourd, carrots, green chillies and leafy greens at a South Asian market"
              fill
              priority
              sizes="(min-width: 1024px) 500px, (min-width: 640px) 70vw, 92vw"
              className="object-cover"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-brand-forest-deep/70 via-brand-forest-deep/5 to-transparent"
            />

            <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-brand-forest-deep/55 px-4 py-3 text-brand-cream backdrop-blur-md sm:inset-x-5 sm:bottom-5">
              <div>
                <p className="text-[0.62rem] font-semibold tracking-[0.18em] text-brand-gold uppercase">
                  Field note
                </p>
                <p className="mt-1 font-display text-[1.05rem] leading-snug font-medium">
                  New harvests are listed every week
                </p>
              </div>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-gold text-brand-forest">
                <Leaf aria-hidden className="size-5" />
              </span>
            </div>
          </div>

          {/* Floating pre-order window card */}
          <motion.div
            animate={reduceMotion ? undefined : { y: [0, -7, 0] }}
            data-reveal=""
            transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-8 -left-1 hidden w-[212px] rounded-2xl border border-brand-line bg-white/95 p-4 shadow-lift backdrop-blur sm:block lg:-left-9"
          >
            <div className="flex items-center gap-2 text-[0.7rem] font-semibold tracking-wide text-brand-leaf-deep uppercase">
              <CalendarClock aria-hidden className="size-4" />
              Pre-order window
            </div>
            <p className="mt-2 font-display text-[1.35rem] leading-[1.1] font-semibold text-brand-forest">
              Opens before harvest
            </p>
            <div className="mt-3.5 flex items-center gap-1.5" aria-hidden>
              {WINDOW_STEPS.map((step) => (
                <span key={step.label} className={`h-1.5 flex-1 rounded-full ${step.className}`} />
              ))}
            </div>
            <p className="mt-2.5 text-[0.68rem] leading-relaxed text-brand-muted">
              Pre-order → Reserved → Harvested → Delivered
            </p>
          </motion.div>

          {/* Floating payment trust card */}
          <motion.div
            animate={reduceMotion ? undefined : { y: [0, 6, 0] }}
            data-reveal=""
            transition={{ duration: 7.5, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
            className="absolute -right-1 -bottom-6 hidden w-[204px] rounded-2xl border border-brand-line bg-white p-4 shadow-lift lg:-right-8 lg:block"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-leaf-soft text-brand-leaf-deep">
                <ShieldCheck aria-hidden className="size-5" />
              </span>
              <div>
                <p className="text-[0.8rem] leading-tight font-semibold text-brand-forest">
                  Paid securely
                </p>
                <p className="mt-0.5 text-[0.66rem] text-brand-muted">SSLCommerz sandbox</p>
              </div>
            </div>
            <div aria-hidden className="dashed-rule my-3" />
            <p className="text-[0.7rem] leading-relaxed text-brand-muted">
              Checkout is verified on our server before an order is ever marked paid.
            </p>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
}
