export const SITE_CONFIG = {
  name: "KrishiHaat",
  tagline: "Pre-order tomorrow's harvest today.",
  description:
    "KrishiHaat is a farm-to-home harvest pre-order platform. Families pre-order seasonal produce before it is harvested; farmers plan their harvest, get paid securely and deliver fresh from the field.",
  category: "Category 0008 · Farm-to-Home Harvest Pre-Order Platform",
  locale: "en-BD",
  currency: "BDT",
  currencySymbol: "৳",
  launchedYear: 2026,
  nav: [
    { label: "How it works", href: "/#how-it-works" },
    { label: "Built for trust", href: "/#built-for-trust" },
    { label: "For families", href: "/#for-families" },
    { label: "For farmers", href: "/#for-farmers" },
  ],
  footerExplore: [
    { label: "How it works", href: "/#how-it-works" },
    { label: "Built for trust", href: "/#built-for-trust" },
    { label: "For families", href: "/#for-families" },
    { label: "For farmers", href: "/#for-farmers" },
  ],
  socials: [] as { label: string; href: string }[],
} as const;

export type SiteNavItem = (typeof SITE_CONFIG.nav)[number];
