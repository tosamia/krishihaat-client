import type { Batch } from "@/types/api";

/**
 * Local, licensed crop photography fallbacks. Batch images uploaded through
 * ImgBB are preferred when available; anything else falls back to a matching
 * local photograph so cards never render broken imagery.
 */
const CATEGORY_IMAGES: Record<string, string> = {
  Fruit: "/images/crops/mango.jpg",
  Vegetable: "/images/vine-tomatoes.jpg",
  "Rice & Grain": "/images/crops/rice.jpg",
  Fish: "/images/crops/fish.jpg",
  "Honey & Dairy": "/images/crops/honey.jpg",
  Spice: "/images/crops/spices.jpg",
};

const REMOTE_IMAGE_HOSTS = new Set(["i.ibb.co", "ibb.co"]);

function vegetableImageFor(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes("potato") || lower.includes("aloo")) return "/images/fresh-potatoes.jpg";
  if (lower.includes("tomato")) return "/images/vine-tomatoes.jpg";
  if (
    lower.includes("spinach") ||
    lower.includes("leaf") ||
    lower.includes("green") ||
    lower.includes("shaak") ||
    lower.includes("shak") ||
    lower.includes("palong") ||
    lower.includes("lau") ||
    lower.includes("gourd")
  ) {
    return "/images/crops/greens.jpg";
  }
  return "/images/hero-vegetable-baskets.jpg";
}

function fruitImageFor(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes("mango") || lower.includes("aam")) return "/images/crops/mango.jpg";
  return "/images/crops/mango.jpg";
}

/** Category/crop aware local fallback photograph. */
export function fallbackBatchImage(batch: Pick<Batch, "category" | "cropName">): string {
  const text = `${batch.cropName} ${batch.category}`;
  if (batch.category === "Vegetable") return vegetableImageFor(text);
  if (batch.category === "Fruit") return fruitImageFor(text);
  return CATEGORY_IMAGES[batch.category] ?? "/images/hero-vegetable-baskets.jpg";
}

/**
 * Returns a safe image path/URL for next/image. Only local assets and the
 * ImgBB hosts configured in next.config.ts are passed through; everything
 * else uses the local fallback photograph.
 */
export function resolveBatchImage(
  batch: Pick<Batch, "image" | "category" | "cropName">,
): string {
  const raw = batch.image?.trim() ?? "";
  if (raw.startsWith("/images/")) return raw;
  if (raw) {
    try {
      const url = new URL(raw);
      if (url.protocol === "https:" && REMOTE_IMAGE_HOSTS.has(url.hostname)) {
        return raw;
      }
    } catch {
      // Not a URL – fall back to local photography.
    }
  }
  return fallbackBatchImage(batch);
}

/** Fallback image for a crop category label (e.g. about page tiles). */
export function imageForCategory(category: string): string {
  return CATEGORY_IMAGES[category] ?? "/images/hero-vegetable-baskets.jpg";
}
