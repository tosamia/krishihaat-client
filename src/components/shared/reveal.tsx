"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { HARVEST_EASE } from "@/lib/motion";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Delay in seconds before the reveal starts. */
  delay?: number;
  /** Vertical travel distance in pixels. */
  y?: number;
  /** Play once (default) or every time it enters the viewport. */
  once?: boolean;
}

/**
 * Scroll-triggered entrance: gentle rise + fade with the signature harvest
 * ease. Renders immediately (no transform/opacity) when the visitor prefers
 * reduced motion.
 */
export function Reveal({ children, className, delay = 0, y = 24, once = true }: RevealProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: "-70px" }}
      transition={{ duration: 0.7, delay, ease: HARVEST_EASE }}
    >
      {children}
    </motion.div>
  );
}
