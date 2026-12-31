"use client";

import { cn } from "@/lib/utils";

/** Responsive desktop table shell: horizontally scrolls inside the card on medium screens. */
export function TableWrap({
  children,
  minWidth = "min-w-[56rem]",
  label,
}: {
  children: React.ReactNode;
  minWidth?: string;
  label?: string;
}) {
  return (
    <div className="hidden overflow-hidden rounded-[1.5rem] border border-brand-line bg-white shadow-soft lg:block">
      <div className="overflow-x-auto">
        <table aria-label={label} className={cn("w-full border-collapse text-left text-sm", minWidth)}>
          {children}
        </table>
      </div>
    </div>
  );
}

export function Th({
  children,
  className,
  scope = "col",
}: {
  children: React.ReactNode;
  className?: string;
  scope?: "col" | "row";
}) {
  return (
    <th
      scope={scope}
      className={cn(
        "border-b border-brand-line bg-brand-cream/70 px-4 py-3 text-[0.68rem] font-semibold tracking-[0.1em] whitespace-nowrap text-brand-muted uppercase",
        className,
      )}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  className,
  colSpan,
}: {
  children: React.ReactNode;
  className?: string;
  colSpan?: number;
}) {
  return (
    <td colSpan={colSpan} className={cn("px-4 py-3.5 align-middle text-brand-forest", className)}>
      {children}
    </td>
  );
}

/** Mobile card list container shown below the desktop table. */
export function MobileList({ children }: { children: React.ReactNode }) {
  return <div className="space-y-3 lg:hidden">{children}</div>;
}
