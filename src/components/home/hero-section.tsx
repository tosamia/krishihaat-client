"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, Sprout, Sun } from "lucide-react";
import { Container } from "@/components/shared/container";
import { useDepth } from "@/hooks/use-depth";

const produce = ["leaf", "tomato", "chilli", "mint"];

export function HeroSection() {
  const depth = useDepth();
  const reduced = useReducedMotion();
  return (
    <section id="top" aria-labelledby="harvest-heading" className="harvest-hero" {...depth}>
      <Container className="hero-layout">
        <motion.div className="hero-story" data-reveal=""
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0 : 0.65, ease: "easeOut" }}>
          <p className="field-label"><Sun size={19} aria-hidden /> Grown in Bangladesh</p>
          <h1 id="harvest-heading">Fresh from<br /><em>the farm.</em></h1>
          <p className="hero-summary">
            Pre-order seasonal produce directly from verified farmers.
            Picked at harvest, delivered to your door.
          </p>
          <div className="hero-actions">
            <Link href="/batches">Browse Harvests <ArrowUpRight aria-hidden /></Link>
            <Link href="/register"><Sprout aria-hidden /> Sell Your Harvest</Link>
          </div>
          <a className="field-guide" href="#how-it-works">
            <ArrowDown aria-hidden /> How it works
          </a>
        </motion.div>

        <div className="harvest-scene" aria-hidden>
          <div className="basket-depth">
            <Image src="/images/harvest/basket.webp" width={1120} height={840} alt=""
              sizes="(min-width: 1240px) 610px, (min-width: 800px) 48vw, 86vw"
              preload className="basket" />
          </div>
          {produce.map(name => (
            <div key={name} className={"flying " + name}>
              <Image src={"/images/harvest/" + name + ".webp"} width={200} height={200}
                unoptimized alt="" />
            </div>
          ))}
          <div className="grower-seal">
            <svg viewBox="0 0 120 120">
              <defs><path id="seal-path" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1 -86 0" /></defs>
              <text><textPath href="#seal-path" textLength="269">FARM TO HOME &#8226; KRISHIHAAT &#8226; </textPath></text>
              <circle cx="60" cy="60" r="33" fill="none" stroke="currentColor" />
            </svg>
            <Sprout strokeWidth={1.5} />
          </div>
        </div>
      </Container>
    </section>
  );
}
