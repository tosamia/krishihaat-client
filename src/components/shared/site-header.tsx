"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/constants/site";
import { HARVEST_EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Container } from "./container";
import { Logo } from "./logo";

/** Sticky translucent header with an animated mobile navigation sheet. */
export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const solid = scrolled || open;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,box-shadow] duration-300",
        solid
          ? "border-b border-brand-line/80 bg-brand-cream/90 shadow-[0_12px_32px_-26px_rgba(22,61,40,0.55)] backdrop-blur-xl"
          : "border-b border-transparent bg-brand-cream/55 backdrop-blur-sm",
      )}
    >
      <Container className="flex h-[4.5rem] items-center justify-between gap-4">
        <Logo />

        <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
          {SITE_CONFIG.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-brand-forest/80 transition-colors hover:bg-brand-leaf-soft/70 hover:text-brand-forest xl:px-4"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild size="sm" className="hidden rounded-full px-4 sm:inline-flex">
            <Link href="/#join">
              Join the first harvest
              <ArrowUpRight aria-hidden />
            </Link>
          </Button>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-xl border border-brand-line-strong bg-white/80 text-brand-forest transition-colors hover:bg-brand-leaf-soft/70 lg:hidden"
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </Container>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: HARVEST_EASE }}
            className="overflow-hidden border-t border-brand-line/70 bg-brand-cream/95 backdrop-blur-xl lg:hidden"
          >
            <Container className="flex flex-col gap-1 py-5">
              {SITE_CONFIG.nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-2xl px-4 py-3 text-[0.95rem] font-medium text-brand-forest transition-colors hover:bg-brand-leaf-soft/70"
                >
                  {item.label}
                </Link>
              ))}
              <Button asChild className="mt-3 rounded-full">
                <Link href="/#join" onClick={() => setOpen(false)}>
                  Join the first harvest
                  <ArrowUpRight aria-hidden />
                </Link>
              </Button>
            </Container>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
