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

/** The official KrishiHaat pre-order loop in four steps. */
export const HOW_IT_WORKS_STEPS: readonly Step[] = [
  {
    number: "01",
    icon: Sprout,
    title: "Choose a Harvest",
    description:
      "Browse open harvest batches from verified farmer groups and pick the crop, farm and harvest date that fits your table.",
  },
  {
    number: "02",
    icon: PackageCheck,
    title: "Pre-order in kg",
    description:
      "Choose your quantity in kilograms (at least the batch minimum), enter your delivery details and see the full price before you pay.",
  },
  {
    number: "03",
    icon: ShieldCheck,
    title: "Pay Securely",
    description:
      "Pay the full order amount in BDT through SSLCommerz sandbox. The server validates the payment before confirming your order.",
  },
  {
    number: "04",
    icon: Truck,
    title: "Get It Delivered After Harvest",
    description:
      "The operator harvests, dispatches and delivers your produce; every confirmed order follows the batch status from field to doorstep.",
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
