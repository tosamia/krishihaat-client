"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import type { Batch } from "@/types/api";

function Count({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visible = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  useEffect(() => {
    const element = ref.current;
    if (!visible || !element || reduced) return;
    const controls = animate(0, value, {
      duration: 0.9, ease: "easeOut",
      onUpdate: n => { element.textContent = Math.round(n).toLocaleString("en-US"); },
    });
    return () => {
      controls.stop();
      element.textContent = value.toLocaleString("en-US");
    };
  }, [value, visible, reduced]);
  return <span ref={ref}>{value.toLocaleString("en-US")}</span>;
}

export function HarvestCounts({ batches }: { batches: Batch[] }) {
  if (!batches.length) return null;
  const counts = [
    ["Harvests", batches.length],
    ["Districts", new Set(batches.map(b => b.district)).size],
    ["Crops", new Set(batches.map(b => b.cropName)).size],
    ["Kg available", batches.reduce((sum, b) => sum + b.availableKg, 0)],
  ] as const;
  return (
    <dl className="harvest-counts" aria-label="Totals for the latest harvests shown here">
      {counts.map(([label,value]) => (
        <div key={label}><dt>{label}</dt><dd><Count value={value} /></dd></div>
      ))}
    </dl>
  );
}
