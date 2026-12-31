import type { Batch } from "@/types/api";

/**
 * Local, licensed crop photography fallbacks. Batch images uploaded through
 * ImgBB are preferred when available; anything else falls back to a matching
 * local photograph so cards never render broken imagery.
 */
const CATEGORY_IMAGES: Record<string, string> = {
  Fruit: "/images/harvest/mango.webp",
  Vegetable: "/images/vine-tomatoes.jpg",
  "Rice & Grain": "/images/crops/rice.jpg",
  Fish: "/images/harvest/fish.webp",
  "Honey & Dairy": "/images/crops/honey.jpg",
  Spice: "/images/harvest/spices.webp",
};

const REMOTE_IMAGE_HOSTS = new Set(["i.ibb.co", "ibb.co"]);

function safeStoredImage(raw: string | undefined): string | null {
  const value = raw?.trim() ?? "";
  if (!value) return null;
  if (value.startsWith("/images/")) return value;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && REMOTE_IMAGE_HOSTS.has(url.hostname)) return value;
  } catch {
    // Not a URL – use local photography.
  }
  return null;
}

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
    return "/images/harvest/greens.webp";
  }
  return "/images/hero-vegetable-baskets.jpg";
}

function fruitImageFor(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes("mango") || lower.includes("aam")) return "/images/harvest/mango.webp";
  return "/images/harvest/mango.webp";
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
  return safeStoredImage(batch.image) ?? fallbackBatchImage(batch);
}

/** Fallback image for a crop category label (e.g. about page tiles). */
export function imageForCategory(category: string): string {
  return CATEGORY_IMAGES[category] ?? "/images/hero-vegetable-baskets.jpg";
}

/**
 * Crop-name aware fallback for order snapshots and payment rows, which do not
 * carry a category. Matches common Bangladeshi crop names, then category words.
 */
export function fallbackCropImage(cropName: string): string {
  const text = cropName.toLowerCase();
  if (/(mango|aam|lychee|litchu|guava|peyara|jackfruit|kathal|banana|kola|papaya|pineapple|watermelon|fruit)/.test(text)) {
    return "/images/harvest/mango.webp";
  }
  if (/(rice|paddy|dhan|chinigura|miniket|atop|balam|wheat|grain|dal|lentil)/.test(text)) {
    return "/images/crops/rice.jpg";
  }
  if (/(fish|rui|ilish|hilsha|catla|magur|tilapia|prawn|shrimp|pangash|koi)/.test(text)) {
    return "/images/harvest/fish.webp";
  }
  if (/(honey|milk|dairy|ghee|butter|mishti|sweet|curd|dahi)/.test(text)) {
    return "/images/crops/honey.jpg";
  }
  if (/(spice|chili|chilli|turmeric|holud|cumin|jeera|coriander|dhonia|ginger|ada|garlic|rosun|cardamom|elach|cinnamon|clove|mustard|morich)/.test(text)) {
    return "/images/harvest/spices.webp";
  }
  if (/(potato|aloo)/.test(text)) return "/images/fresh-potatoes.jpg";
  if (/(tomato)/.test(text)) return "/images/vine-tomatoes.jpg";
  if (/(spinach|leaf|greens|shaak|shak|palong|lau|gourd|brinjal|begun|okra|bhendi|bean|cabbage|cauliflower|carrot|pumpkin|cucumber|vegetable)/.test(text)) {
    return "/images/harvest/greens.webp";
  }
  return "/images/hero-vegetable-baskets.jpg";
}

/** Safe image for an order snapshot (stored URL when allowed, else crop fallback). */
export function resolveOrderImage(order: { image: string; cropName: string }): string {
  return safeStoredImage(order.image) ?? fallbackCropImage(order.cropName);
}

/** Safe image for an admin crop row / stored crop image. */
export function resolveCropImage(crop: { image?: string; name?: string; category?: string }): string {
  return (
    safeStoredImage(crop.image) ??
    (crop.category ? imageForCategory(crop.category) : fallbackCropImage(crop.name ?? ""))
  );
}
