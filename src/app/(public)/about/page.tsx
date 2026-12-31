import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  HandCoins,
  Leaf,
  ShieldCheck,
  ShoppingBasket,
  Sprout,
  Truck,
  Users,
} from "lucide-react";
import { Container } from "@/components/shared/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import { HOW_IT_WORKS_STEPS, PLATFORM_PILLARS } from "@/constants/content";

export const metadata = {
  title: "About",
  description:
    "KrishiHaat is a farm-to-home harvest pre-order platform connecting verified farmer groups with city buyers. Learn how pre-ordering, verification and secure payments work.",
};

const ROLES = [
  {
    icon: ShoppingBasket,
    title: "Buyers",
    tagline: "Reserve the season",
    description:
      "Create a free account, browse open harvests, and pre-order in whole kilograms. Track every order and its payment from your personal dashboard.",
  },
  {
    icon: Sprout,
    title: "Farmer groups",
    tagline: "Sell before you pick",
    description:
      "Register your farm, wait for admin verification, then publish harvest batches with a harvest date, price per kg and available stock. See confirmed demand before harvest day.",
  },
  {
    icon: BadgeCheck,
    title: "KrishiHaat admins",
    tagline: "Keep the marketplace honest",
    description:
      "Admins curate the master crop list, verify farmer groups, watch every batch and payment, and keep the platform's analytics in view.",
  },
] as const;

const VALUES = [
  {
    icon: BadgeCheck,
    title: "Verified farmers only",
    text: "An operator cannot publish a batch until an admin has verified their farm group.",
  },
  {
    icon: HandCoins,
    title: "Fair, visible pricing",
    text: "Every batch shows a fixed price per kilogram, minimum order and delivery charge in BDT before you commit.",
  },
  {
    icon: ShieldCheck,
    title: "Never oversold",
    text: "Stock is reserved atomically only after a validated payment, so two families can never claim the same basket.",
  },
  {
    icon: Truck,
    title: "Harvest-led delivery",
    text: "Batches follow the real harvest: opened for pre-order, dispatched after harvest, then delivered to your door.",
  },
] as const;

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-20">
        <div aria-hidden className="hero-glow pointer-events-none absolute inset-0 -z-10" />
        <div
          aria-hidden
          className="field-dots pointer-events-none absolute top-16 right-0 -z-10 hidden h-72 w-72 opacity-50 [mask-image:radial-gradient(circle_at_center,black,transparent_72%)] lg:block"
        />
        <Container className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <span className="eyebrow">About KrishiHaat</span>
            <h1 className="mt-4 font-display text-[2.4rem] leading-[1.04] font-semibold tracking-[-0.035em] text-brand-forest sm:text-[3.2rem] lg:text-[3.6rem]">
              From the soil to your table,{" "}
              <span className="text-brand-leaf-deep italic">without the middle chain.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-[1.8] text-brand-muted sm:text-[1.06rem]">
              KrishiHaat is a farm-to-home harvest pre-order platform. Verified farmer groups list
              an upcoming harvest before it is picked; families reserve it in kilograms at a
              locked BDT price and receive it fresh after harvest day.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="rounded-full px-6">
                <Link href="/batches">
                  Browse Harvests
                  <ArrowUpRight aria-hidden />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full px-6">
                <Link href="/register">
                  <Sprout aria-hidden className="text-brand-leaf-deep" />
                  Sell Your Harvest
                </Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[0.82rem] font-medium text-brand-muted">
              <span className="inline-flex items-center gap-2">
                <Leaf aria-hidden className="size-4 text-brand-leaf-deep" />
                Seasonal, harvest-first produce
              </span>
              <span className="inline-flex items-center gap-2">
                <Users aria-hidden className="size-4 text-brand-leaf-deep" />
                Built for all 64 districts
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[500px]">
            <div
              aria-hidden
              className="absolute inset-x-3 top-3 hidden h-full translate-x-2 rotate-[2deg] rounded-[2.4rem] bg-brand-gold-soft/80 sm:block"
            />
            <div className="relative aspect-[5/4.6] overflow-hidden rounded-[2.3rem] border-[6px] border-white bg-brand-cream-deep shadow-lift">
              <Image
                src="/images/field-seedlings.jpg"
                alt="Young green maize seedlings growing in rows in dark, freshly tilled soil"
                fill
                priority
                sizes="(min-width: 1024px) 500px, (min-width: 640px) 70vw, 92vw"
                className="object-cover"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-brand-forest-deep/75 via-brand-forest-deep/5 to-transparent"
              />
              <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-brand-forest-deep/55 px-4 py-3 text-brand-paper backdrop-blur-md sm:inset-x-5 sm:bottom-5">
                <p className="text-[0.62rem] font-semibold tracking-[0.18em] text-brand-gold uppercase">
                  Why we exist
                </p>
                <p className="mt-1 font-display text-[1.15rem] leading-snug font-medium">
                  Farmers should know who they are growing for — and families should know where
                  dinner comes from.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="scroll-mt-24 border-y border-brand-line/80 bg-brand-cream-deep/60 py-16 sm:py-24"
      >
        <Container>
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="How pre-ordering works"
              title="Four clear steps from farm to doorstep."
              description="No auctions and no mystery middlemen — just a clear promise between the farmer group that grows your food and the household that eats it."
            />
          </Reveal>

          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-5">
            {HOW_IT_WORKS_STEPS.map((step, index) => (
              <li key={step.number} className="h-full">
                <Reveal delay={index * 0.07} className="h-full">
                  <article className="group relative flex h-full flex-col rounded-[1.75rem] border border-brand-line bg-white p-6 shadow-soft transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-brand-leaf/35 hover:shadow-lift">
                    <div className="flex items-center justify-between">
                      <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-forest text-brand-gold shadow-soft transition-transform duration-300 group-hover:-rotate-6">
                        <step.icon aria-hidden className="size-5" />
                      </span>
                      <span className="font-display text-sm font-semibold tracking-[0.1em] text-brand-leaf-deep">
                        {step.number}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-[1.3rem] leading-tight font-semibold text-brand-forest">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-[0.9rem] leading-[1.7] text-brand-muted">
                      {step.description}
                    </p>
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Roles */}
      <section className="py-16 sm:py-24">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="One harvest chain, three roles"
              title="Everyone has a clear part to play."
              description="KrishiHaat keeps buyers, farmer groups and admins in separate lanes, each with the tools and permissions their job needs."
            />
          </Reveal>

          <div className="mt-10 grid gap-5 lg:mt-12 lg:grid-cols-3">
            {ROLES.map((role, index) => (
              <Reveal key={role.title} delay={index * 0.08} className="h-full">
                <article className="flex h-full flex-col rounded-[1.9rem] border border-brand-line bg-white p-6 shadow-card sm:p-7">
                  <div className="flex items-center gap-3.5">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-leaf-soft text-brand-forest">
                      <role.icon aria-hidden className="size-5" />
                    </span>
                    <div>
                      <p className="text-[0.64rem] font-semibold tracking-[0.15em] text-brand-leaf-deep uppercase">
                        {role.tagline}
                      </p>
                      <h3 className="font-display text-[1.45rem] leading-tight font-semibold text-brand-forest">
                        {role.title}
                      </h3>
                    </div>
                  </div>
                  <p className="mt-4 text-[0.92rem] leading-[1.75] text-brand-muted">
                    {role.description}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Values + pillars */}
      <section className="border-t border-brand-line/80 bg-brand-cream-deep/60 py-16 sm:py-24">
        <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-14">
          <Reveal>
            <SectionHeading
              eyebrow="What we stand for"
              title="Trust is grown, not claimed."
              description="KrishiHaat is built around a few simple rules that protect both the people who grow food and the people who buy it."
            />
            <div className="relative mt-8 overflow-hidden rounded-[1.9rem] border-[6px] border-white shadow-lift">
              <div className="relative aspect-[16/10]">
                <Image
                  src="/images/wheat-harvest.jpg"
                  alt="A golden wheat field with two farmers shaking hands in the distance"
                  fill
                  sizes="(min-width: 1024px) 480px, 92vw"
                  className="object-cover"
                />
                <div aria-hidden className="photo-vignette absolute inset-0" />
                <p className="absolute inset-x-5 bottom-5 font-display text-[1.35rem] leading-snug font-medium text-brand-paper">
                  A fair price for the harvest, a fair promise to the kitchen.
                </p>
              </div>
            </div>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2">
            {VALUES.map((value, index) => (
              <Reveal key={value.title} delay={index * 0.07} className="h-full">
                <article className="flex h-full flex-col rounded-[1.6rem] border border-brand-line bg-white p-5 shadow-soft sm:p-6">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-forest text-brand-gold">
                    <value.icon aria-hidden className="size-5" />
                  </span>
                  <h3 className="mt-4 font-display text-[1.2rem] leading-tight font-semibold text-brand-forest">
                    {value.title}
                  </h3>
                  <p className="mt-2 text-[0.86rem] leading-[1.7] text-brand-muted">{value.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Platform pillars */}
      <section className="py-16 sm:py-24">
        <Container>
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="Under the hood"
              title="Good food needs good groundwork."
              description="These are the engineering promises behind every KrishiHaat pre-order."
            />
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-5">
            {PLATFORM_PILLARS.map((pillar, index) => (
              <Reveal key={pillar.title} delay={index * 0.06} className="h-full">
                <article className="flex h-full flex-col rounded-[1.6rem] border border-brand-line bg-white p-6 shadow-soft">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-leaf-soft text-brand-forest">
                    <pillar.icon aria-hidden className="size-5" />
                  </span>
                  <h3 className="mt-4 font-display text-[1.2rem] leading-tight font-semibold text-brand-forest">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-[0.86rem] leading-[1.7] text-brand-muted">
                    {pillar.description}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Closing CTA */}
      <section className="pb-20 sm:pb-28">
        <Container>
          <Reveal>
            <div className="relative isolate overflow-hidden rounded-[2.5rem] bg-brand-forest px-6 py-12 text-center text-brand-paper shadow-lift sm:px-10 sm:py-16">
              <div aria-hidden className="field-dots absolute inset-0 opacity-20" />
              <div aria-hidden className="tilled-rows absolute inset-0 opacity-70" />
              <div className="relative mx-auto max-w-2xl">
                <span className="eyebrow eyebrow-on-dark justify-center">Join the harvest</span>
                <h2 className="mt-4 font-display text-[2rem] leading-[1.08] font-semibold tracking-[-0.03em] text-brand-paper sm:text-[2.5rem]">
                  Ready to reserve this season&rsquo;s harvest?
                </h2>
                <p className="mx-auto mt-4 max-w-lg text-[0.96rem] leading-[1.75] text-brand-paper/75">
                  Browse open batches from verified farmer groups, or register your farm and sell
                  your next harvest before it is picked.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Button asChild size="lg" variant="harvest" className="rounded-full px-6">
                    <Link href="/batches">
                      Browse Harvests
                      <ArrowUpRight aria-hidden />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="ghost"
                    className="rounded-full px-5 text-brand-paper hover:bg-white/10 hover:text-brand-paper"
                  >
                    <Link href="/register">Create an account</Link>
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
