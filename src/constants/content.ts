import {
  CalendarClock,
  Camera,
  HandCoins,
  Leaf,
  MapPinned,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Sprout,
  Truck,
  type LucideIcon,
} from "lucide-react";

export interface TrustPoint {
  icon: LucideIcon;
  title: string;
  description: string;
}

/** Hero trust strip — product promises grounded in how the platform works. */
export const TRUST_POINTS: readonly TrustPoint[] = [
  {
    icon: HandCoins,
    title: "Farm-direct pricing",
    description: "No middle chain between the grower and your kitchen.",
  },
  {
    icon: CalendarClock,
    title: "Harvest-window fresh",
    description: "Produce is picked for confirmed pre-orders, not for shelves.",
  },
  {
    icon: ShieldCheck,
    title: "Secure BDT checkout",
    description: "Payments handled through SSLCommerz sandbox checkout.",
  },
  {
    icon: MapPinned,
    title: "Field-to-door traceability",
    description: "Every order remembers its farm, batch and harvest date.",
  },
];

export interface Step {
  number: string;
  icon: LucideIcon;
  title: string;
  description: string;
}

/** The pre-order loop in three steps. */
export const HOW_IT_WORKS_STEPS: readonly Step[] = [
  {
    number: "01",
    icon: Sprout,
    title: "A farmer opens a harvest batch",
    description:
      "They name the crop, the quantity they expect to harvest, the price and the last date to pre-order. The window opens before the harvest, never after.",
  },
  {
    number: "02",
    icon: CalendarClock,
    title: "Your family pre-orders before the deadline",
    description:
      "Browse open batches by crop and season, reserve exactly what you need, and lock today's price. Stock is reserved for you the moment you order.",
  },
  {
    number: "03",
    icon: Truck,
    title: "We harvest, pack and bring it home",
    description:
      "Farmers harvest against confirmed orders, pack them fresh and hand them over for delivery. Track every step from field to doorstep.",
  },
];

export interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
  tag: string;
}

/** The four engineering challenges expressed as user-facing platform promises. */
export const PLATFORM_PILLARS: readonly Feature[] = [
  {
    icon: CalendarClock,
    title: "No oversold harvests",
    description:
      "Pre-orders are accepted only inside open harvest windows, and stock is reserved atomically so two families never claim the same basket.",
    tag: "Harvest integrity",
  },
  {
    icon: ShieldCheck,
    title: "Payments you can trace",
    description:
      "Checkout runs through SSLCommerz sandbox and is confirmed server-to-server before an order is marked paid. Your browser never decides.",
    tag: "Secure payments",
  },
  {
    icon: Sparkles,
    title: "A crop advisor in your pocket",
    description:
      "Planning a balcony garden or a seasonal menu? A Gemini-powered advisor will suggest what to grow, buy and cook this season.",
    tag: "AI advisory",
  },
  {
    icon: Camera,
    title: "Real photos from real farms",
    description:
      "Farmers upload authentic photographs of their produce through a secure server-side pipeline, so what you pre-order is what you see.",
    tag: "Authentic media",
  },
];

export interface AudiencePanel {
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  points: { icon: LucideIcon; text: string }[];
}

export const FAMILY_PANEL: AudiencePanel = {
  eyebrow: "For families",
  title: "Know exactly where dinner comes from.",
  description:
    "Pre-order the season's best before it leaves the soil. You get a fair price, a named farm and produce that hasn't spent a week in a cold chain.",
  image: "/images/vine-tomatoes.jpg",
  imageAlt: "Ripe red tomatoes still on the vine, glistening with fresh water droplets",
  points: [
    { icon: Leaf, text: "Seasonal crops at their peak, not out of season in a warehouse" },
    { icon: HandCoins, text: "Price locked when you pre-order — no surprise markup at delivery" },
    { icon: PackageCheck, text: "Clear order states from placed to delivered" },
  ],
};

export const FARMER_PANEL: AudiencePanel = {
  eyebrow: "For farmers",
  title: "Sell the harvest before you pick it.",
  description:
    "Open a harvest batch, see confirmed demand before harvest day, and get paid securely. Plan what to grow with real orders in front of you.",
  image: "/images/wheat-harvest.jpg",
  imageAlt: "A golden wheat field with two farmers shaking hands in the distance",
  points: [
    { icon: Sprout, text: "Publish crops and dated harvest batches from one dashboard" },
    { icon: ShieldCheck, text: "Payments verified server-side through SSLCommerz sandbox" },
    { icon: Sparkles, text: "AI-assisted descriptions and seasonal growing tips" },
  ],
};
