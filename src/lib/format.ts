/** Formatting helpers shared by the public marketplace pages. */

const numberFormatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

/** Formats a BDT amount, e.g. 120.5 -> "BDT 120.5", 1200 -> "BDT 1,200". */
export function formatBdt(amount: number): string {
  if (!Number.isFinite(amount)) return "BDT 0";
  const rounded = Math.round((amount + Number.EPSILON) * 100) / 100;
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(rounded);
  return `BDT ${formatted}`;
}

/** Whole kilograms with thousands separators: 1200 -> "1,200 kg". */
export function formatKg(kg: number): string {
  return `${numberFormatter.format(kg)} kg`;
}

/** Deterministic short date: "2026-06-10T..." -> "10 Jun 2026". */
export function formatHarvestDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date to be announced";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** Deterministic long date + time for order references. */
export function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(date) + " UTC";
}

/** Whole days from now until the harvest date (0 when today or past). */
export function daysUntilHarvest(harvestDate: string, now = Date.now()): number {
  const target = new Date(harvestDate).getTime();
  if (Number.isNaN(target)) return 0;
  return Math.max(0, Math.ceil((target - now) / 86_400_000));
}

/** Human countdown label for harvest dates. */
export function harvestCountdownLabel(harvestDate: string, now = Date.now()): string {
  const target = new Date(harvestDate).getTime();
  if (Number.isNaN(target)) return "Harvest date to be announced";
  if (target <= now) return "Harvest date passed";
  const days = daysUntilHarvest(harvestDate, now);
  if (days === 0) return "Harvest day is today";
  if (days === 1) return "Harvests tomorrow";
  return `Harvests in ${days} days`;
}
