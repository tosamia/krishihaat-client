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
    { label: "Home", href: "/" },
    { label: "Harvest Batches", href: "/batches" },
    { label: "AI Assistant", href: "/ai-assistant" },
    { label: "About", href: "/about" },
  ],
  footerExplore: [
    { label: "Home", href: "/" },
    { label: "Harvest Batches", href: "/batches" },
    { label: "AI Assistant", href: "/ai-assistant" },
    { label: "About", href: "/about" },
    { label: "Login", href: "/login" },
    { label: "Register", href: "/register" },
  ],
  contact: {
    email: "hello@krishihaat.example",
    phone: "+880 1700-000000",
    address: "KrishiHaat, Dhaka, Bangladesh",
  },
  socials: [
    { label: "X", href: "https://x.com/" },
    { label: "Facebook", href: "https://facebook.com/" },
    { label: "Instagram", href: "https://instagram.com/" },
  ],
} as const;

export type SiteNavItem = (typeof SITE_CONFIG.nav)[number];
