# KrishiHaat Client

Web client for **KrishiHaat** — Assignment 10, Category 0008, Farm-to-Home Harvest Pre-Order Platform.

Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4 + shadcn/ui conventions + Framer Motion + Lucide + React Hook Form + Zod + Sonner + Recharts + BetterAuth client.

## Phase 01 status

Foundation and brand launch page are complete. The landing page is the only route; authentication, marketplace, dashboards and checkout arrive in later phases. The header/footer/nav label upcoming features honestly as not yet live.

## Requirements

- Node.js `>=20.19` (developed on v24.18)
- npm 11+
- Running KrishiHaat API at `http://localhost:5000` (for live platform status pill; the page renders fine without it)

## Quick start

```bash
npm install
cp .env.example .env.local   # defaults already point to localhost
npm run dev                  # http://localhost:3000
```

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Next.js dev server on port 3000 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build on port 3000 |
| `npm run lint` | ESLint (`eslint-config-next` core-web-vitals + TypeScript) |
| `npm run typecheck` | `next typegen && tsc --noEmit` |

## Environment variables

| Variable | Example | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000/api` | Express API base (includes `/api`, no trailing slash) |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | `http://localhost:5000` | BetterAuth API origin (no `/api`) |

Only `NEXT_PUBLIC_*` values belong here — never place secrets in client env. Real env files are git-ignored; `.env.example` is tracked.

## Project structure

```
public/images/                 Curated Unsplash photography + CREDITS.md
src/
├── app/
│   ├── globals.css            Brand tokens, theme mapping, textures, base styles
│   ├── layout.tsx             Fonts (Fraunces + Plus Jakarta Sans), metadata, header/footer, toaster
│   ├── page.tsx               Landing page composition
│   ├── loading.tsx            Skeleton fallback
│   ├── error.tsx              Branded error boundary (retry + home)
│   ├── not-found.tsx          Branded 404
│   └── icon.svg               Favicon (sun + leaf mark)
├── components/
│   ├── ui/                    shadcn-style primitives: button, badge, card, input, label,
│   │                          separator, skeleton, sonner
│   ├── shared/                Container, Logo, Reveal, SectionHeading, SiteHeader, SiteFooter,
│   │                          PlatformStatus
│   └── home/                  HeroSection, TrustStrip, HowItWorksSection, AudienceSection,
│                              PillarsSection, CtaSection
├── constants/                 site.ts (config/nav), content.ts (landing content)
├── lib/
│   ├── api/client.ts          Typed fetch wrapper (envelope, errors, cookies)
│   ├── auth/client.ts         BetterAuth browser client (prepared for Phase 02)
│   ├── env.ts                 Zod-validated public env
│   ├── motion.ts              Signature easing curve
│   └── utils.ts               cn()
└── types/api.ts               Health response types
```

## Design system (summary)

- **Palette:** forest `#163D28`, leaf `#659447`, harvest gold `#F4B942`, warm cream `#FAF7EF`, white `#FFFFFF`, plus derived supportive tones.
- **Type:** `Fraunces` (display serif) + `Plus Jakarta Sans` (body/UI), loaded via `next/font/google`.
- **Tokens:** defined once in `src/app/globals.css`; components use semantic/brand utilities only.
- **Motion:** Framer Motion with `[0.22, 1, 0.36, 1]` easing; `Reveal` disables animation for `prefers-reduced-motion`; `noscript` fallback keeps content visible without JS.
- Full guidance: `../planning/DESIGN_SYSTEM.md`.

## Landing page sections

1. **Hero** — "Pre-order tomorrow's harvest, today." with layered vegetable-basket photography, floating pre-order-window and payment-trust cards.
2. **Trust strip** — farm-direct pricing, harvest-window freshness, secure BDT checkout, traceability.
3. **How it works** — three steps from harvest batch to doorstep, with a field photo.
4. **Audience panels** — dedicated light/dark cards for families (`#for-families`) and farmers (`#for-farmers`).
5. **Built for trust** — four platform pillars (harvest integrity, secure payments, AI advisory, authentic media).
6. **Closing CTA** — wheat-field band with "what opens next" and live `PlatformStatus`.
7. **Footer** — forest footer with anchors, roadmap tags and status.

## Accessibility & verification notes

- Semantic landmarks, skip-to-content link, focus-visible rings, `aria-expanded`/`aria-controls` mobile nav, `prefers-reduced-motion` support, alt text on all photos.
- Checked at 1440px and true 390px viewports (no horizontal overflow), mobile menu toggle, and zero console errors during headless verification.

## Deployment

See `../planning/DEPLOYMENT.md`. Summary: Vercel project with root `krishihaat-client`, env `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_BETTER_AUTH_URL` pointing at the Render API.
