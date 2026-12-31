# KrishiHaat Client

Web client for **KrishiHaat** — Assignment 10, Category 0008, Farm-to-Home Harvest Pre-Order Platform.

Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4 + shadcn/ui conventions + Framer Motion + Lucide + React Hook Form + Zod + Sonner + Recharts + BetterAuth client.

## Phase 04 status (public website complete)

Implemented and verified against the real Phase 03 server APIs:

- **Homepage (`/`)**: official hero with **Browse Harvests** (`/batches`) and **Sell Your Harvest** (`/register`) buttons, Motion animation, trust strip, and a live **Latest harvests** section that loads the 6 newest open batches with stock remaining from `GET /api/batches/latest` (skeleton, error, empty and retry states). Followed by the official 4-step workflow, an extra **Crops in season** section (6 category tiles linking to `/batches?category=...`), audience panels, platform pillars and closing CTA.
- **Marketplace (`/batches`)**: server-side search (batch title or crop name), category and district filters, sort (`Harvest date soonest`, `Price: low to high`, `Price: high to low`), 9 batches per page with numbered pages and Previous/Next. All state lives in the URL so it survives reload and deep links; search is debounced and every query change resets to page 1. Responsive 3/2/1 equal-height card grid with skeleton, error, no-results and clear-filters states.
- **Batch detail (`/batches/[id]`)**: photograph, harvest facts, live inventory progress, verified operator summary, breadcrumb and Not Found / error states. The pre-order panel applies availability gates (sold out, harvest date passed, dispatched/delivered/cancelled) and role gates (guests get login/register with `?next=/batches/[id]`; operator/admin accounts are told pre-orders are buyer-only). Buyers get a real form: read-only name/email, editable phone, 64-district delivery dropdown, address and whole-kilogram quantity with quick Min/Half/Max chips, live `quantity × pricePerKg + deliveryCharge` BDT summary, client validation and server field-error mapping. Submitting calls `POST /api/orders` and hands the created **pending / unpaid** order to `CheckoutPanel`.
- **Checkout hand-off UI**: shows the order summary, credentials and pending/unpaid status with an honestly disabled “Pay with SSLCommerz — coming soon” button. It never simulates payment success; SSLCommerz sandbox payment and the atomic stock decrement arrive in Phase 05.
- **About (`/about`)** rewritten with the farm-to-home story, 4-step workflow, buyer/operator/admin roles, trust values, platform pillars and CTAs. **Footer** refreshed with current feature badges, quick links, six category links, contact, new X logo and live platform status. Custom 404, loading and error boundaries kept polished.
- Auth, protected dashboard shell and profile continue to work from Phase 02; admin crop/user/batch management UIs, operator batch management and dashboard data views arrive in later phases.
- **Local imagery**: six crop photos in `public/images/crops/` (sources and licences in `public/images/CREDITS.md`) are used for category tiles and as fallbacks when a batch has no uploaded photo; ImgBB-hosted images are used when present.

## Requirements

- Node.js `>=20.19` (developed on v24.18)
- npm 11+
- Running KrishiHaat API at `http://localhost:5000` (auth, profile and dashboard data require it)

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

Only `NEXT_PUBLIC_*` values belong here — never place secrets in client env. Google OAuth credentials live only on the server (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` in `krishihaat-server/.env`). Real env files are git-ignored; `.env.example` is tracked.

## Routes

| Route | Access | Notes |
| --- | --- | --- |
| `/` | Public | Official hero, 6 latest open batches, 4-step workflow, seasonal crop tiles, audience/pillars/CTA |
| `/batches` | Public | Server-paginated marketplace (search, category, district, sort, 9/page) with URL state |
| `/batches/[id]` | Public | Harvest details, live inventory, operator summary and buyer pre-order form (guests → login with `next`) |
| `/about` | Public | Story, 4-step workflow, roles, trust values, pillars and CTAs |
| `/login`, `/register` | Guests only | Authenticated users redirect to their dashboard |
| `/dashboard` | Authenticated | Redirects to role dashboard |
| `/dashboard/user` (+ `/orders`, `/payments`) | Role `user` | Buyer overview + placeholders |
| `/dashboard/operator` (+ `/add-batch`, `/my-batches`) | Role `operator` | Banner + locked Add Batch until verified |
| `/dashboard/admin` (+ `/crops`, `/users`, `/batches`, `/transactions`) | Role `admin` | Admin overview + placeholders |
| `/dashboard/profile` | Any authenticated role | Edit profile; updates navbar/topbar without logout |
| any unknown URL | Public | Custom farm-themed 404 with Back to Home |

## Project structure

```
public/images/                 Curated Unsplash + crop category photography (crops/) + CREDITS.md
src/
├── app/
│   ├── layout.tsx             Fonts, metadata, ThemeProvider, AuthProvider, Toaster
│   ├── globals.css            Brand tokens, theme mapping, textures, base styles
│   ├── loading.tsx / error.tsx / not-found.tsx / icon.svg
│   ├── (public)/              Public layout (SiteHeader + SiteFooter), home, about, batches, login, register
│   └── dashboard/             Protected dashboard layout + role pages + profile
├── components/
│   ├── ui/                    shadcn-style primitives (button, badge, card, input, label, skeleton, sonner…)
│   ├── shared/                Container, Logo, Reveal, SectionHeading, SiteHeader, SiteFooter, UserAvatar, PlatformStatus
│   ├── home/                  HeroSection, TrustStrip, LatestBatchesSection, HowItWorksSection, SeasonalCropsSection, AudienceSection, PillarsSection, CtaSection
│   ├── batches/               BatchCard, skeletons, BatchesExplorer, BatchDetail, PreOrderForm
│   ├── checkout/              CheckoutPanel (pending/unpaid hand-off until SSLCommerz)
│   ├── auth/                  AuthShell
│   ├── dashboard/             DashboardShell, StatCard, PlaceholderPanel
│   └── providers/             AuthProvider (session → JWT → user)
├── constants/                 site.ts, content.ts, districts.ts (64 districts)
├── lib/
│   ├── api/client.ts          Typed fetch wrapper (envelope, errors, Bearer token support)
│   ├── api/batches.ts         Public batches list/latest/detail + create order calls
│   ├── format.ts              BDT, kg, harvest date and countdown formatting
│   ├── crop-images.ts         Local/ImgBB image resolution and category fallbacks
│   ├── auth/client.ts         BetterAuth browser client
│   ├── auth/types.ts          AuthUser, roles, labels, dashboard path, initials
│   ├── env.ts                 Zod-validated public env
│   ├── motion.ts, utils.ts
└── types/api.ts
```

## Auth flow

1. `/register` or `/login` calls BetterAuth (`authClient.signUp.email` / `signIn.email`); the session cookie is set by the API.
2. `AuthProvider` calls `POST /api/auth/token` with credentials to obtain a JWT + sanitized user, and stores the token for `Authorization: Bearer <token>` on protected API calls.
3. On reload, `AuthProvider` repeats step 2, so private routes survive refresh; guests are redirected to `/login?next=<path>` and returned there after login.
4. Logout calls `authClient.signOut()` and clears local auth state.

## Design system (summary)

- **Palette:** forest `#163D28`, leaf `#659447`, harvest gold `#F4B942`, warm cream `#FAF7EF`, white `#FFFFFF`, plus derived supportive tones.
- **Type:** `Fraunces` (display serif) + `Plus Jakarta Sans` (body/UI), loaded via `next/font/google`.
- **Tokens:** defined once in `src/app/globals.css`; components use semantic/brand utilities only.
- **Motion:** Framer Motion with `[0.22, 1, 0.36, 1]` easing; `Reveal` disables animation for `prefers-reduced-motion`.
- Full guidance: `../planning/DESIGN_SYSTEM.md`.

## Verification notes

### Phase 04 (public website)

- `npm run typecheck` passed; `npm run lint` exit 0 (0 errors, 2 pre-existing React Compiler warnings in RHF `watch()` forms); `npm run build` compiled successfully under Cache Components with `/`, `/about`, `/batches` static and `/batches/[id]` partial-prerendered (static skeleton fallback + client fetch).
- Headless Chrome CDP script against the production build (`npm start`) + real API on `:5000`: **23/23 UI checks passed**, plus **6/6 API contract checks** for the pre-order boundary.
- Coverage: home hero CTAs and 4 steps; exactly 6 newest open/non-sold-out batches; equal-height/width cards (3-up desktop) with loaded imagery; category tiles; `/batches` default 9/page with numbered pagination; debounced title search and crop-name search; category, district and price sorts; page 2 and Prev/Next; URL state restored after reload; page reset on filter change; empty state and clear filters; detail page fields, inventory progress and operator summary; guest login gate with encoded `next` and return flow after buyer login; operator role gate; read-only identity, prefill, live totals (10 kg → BDT 1,350; 25 kg → BDT 3,150; 1,200 kg → BDT 144,150); invalid inputs blocked without creating orders; successful submit creates a real `pending`/`unpaid` order with server total and **no** stock decrement or payment record; sold-out, expired, dispatched and not-found gates; About; footer and custom 404; 3/2/1 grid and no horizontal overflow at 1440/1024/768/390 px; zero uncaught page exceptions.
- All test users, batches, crops, orders and payments created by the script were removed afterwards.
- Server contract checks confirmed: unauthenticated order create → 401; below minimum → 400 `BELOW_MIN_ORDER`; above stock → 409 `INSUFFICIENT_STOCK`; tampered `pricePerKg`/`totalAmount` fields rejected → 400 `VALIDATION_ERROR`; valid order → 201 `pending`/`unpaid` with `KH-` tranId and unchanged `availableKg`.
- Not verifiable locally: live SSLCommerz checkout (Phase 05, credentials pending) — the checkout UI deliberately stays pending/unpaid.

### Phase 02 (auth & dashboard)

Headless Chrome (CDP) checks passed for: guest navbar/4-step home, guest redirect with `next`, client validation, operator registration (64 districts + required farm name) with unverified banner and locked Add Batch, session persistence on reload, cross-role redirects, authenticated users bounced away from `/login`/`/register`, profile edit updating topbar/navbar live, verified operator banner removal/Add Batch unlock, logout clearing session, buyer registration + intended-page login redirect, wrong-password toast, custom 404, no horizontal overflow at 390px on `/`, `/login`, `/register`, mobile menu toggle.

## Deployment

See `../planning/DEPLOYMENT.md`. Summary: Vercel project with root `krishihaat-client`, env `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_BETTER_AUTH_URL` pointing at the Render API.
