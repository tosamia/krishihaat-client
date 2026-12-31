# KrishiHaat Client

Web client for **KrishiHaat** — Assignment 10, Category 0008, Farm-to-Home Harvest Pre-Order Platform.

Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4 + shadcn/ui conventions + Framer Motion + Lucide + React Hook Form + Zod + Sonner + Recharts + BetterAuth client.

## Phase 02 status

Implemented:

- Public layout (`src/app/(public)/`) with session-aware sticky navbar and footer: guest Login/Register, authenticated avatar (initials fallback), name + role badge, dashboard link, logout, active-link highlighting, responsive mobile menu.
- `/login` and `/register` built with RHF + Zod + Sonner + Motion design system: official registration fields (full name, email, password, phone, 64-district dropdown, account type User/Operator, required farm/group name for operators), password rule hint, Google login button, intended-page redirect, authenticated users redirected to their role dashboard.
- Auth provider: restores session via BetterAuth cookie → `POST /api/auth/token` → Bearer JWT; refreshes user on reload; logout clears both.
- Protected dashboard shell (`/dashboard/*`) with collapsible sidebar, top bar (photo/name/role), role-based menus, mobile drawer, and client-side role guards. Wrong-role access redirects to the user's own dashboard; guests go to `/login?next=...`.
- `/dashboard/user`, `/dashboard/operator`, `/dashboard/admin`, `/dashboard/profile` foundations, unverified-operator banner and locked Add Batch page, plus honest placeholder panels for routes scheduled for later phases.
- Official homepage 4-step workflow, `/about`, `/batches` placeholder, custom 404 with Back to Home, new X logo, footer.
- Crops, batches, orders, payments, AI and charts arrive in Phases 03–06.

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
| `/` | Public | Landing with official hero, 4-step workflow, audience/pillars/CTA |
| `/batches` | Public | Placeholder until Phase 03 marketplace |
| `/about` | Public | About + 4-step workflow |
| `/login`, `/register` | Guests only | Authenticated users redirect to their dashboard |
| `/dashboard` | Authenticated | Redirects to role dashboard |
| `/dashboard/user` (+ `/orders`, `/payments`) | Role `user` | Buyer overview + placeholders |
| `/dashboard/operator` (+ `/add-batch`, `/my-batches`) | Role `operator` | Banner + locked Add Batch until verified |
| `/dashboard/admin` (+ `/crops`, `/users`, `/batches`, `/transactions`) | Role `admin` | Admin overview + placeholders |
| `/dashboard/profile` | Any authenticated role | Edit profile; updates navbar/topbar without logout |
| any unknown URL | Public | Custom farm-themed 404 with Back to Home |

## Project structure

```
public/images/                 Curated Unsplash photography + CREDITS.md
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
│   ├── home/                  HeroSection, TrustStrip, HowItWorksSection, AudienceSection, PillarsSection, CtaSection
│   ├── auth/                  AuthShell
│   ├── dashboard/             DashboardShell, StatCard, PlaceholderPanel
│   └── providers/             AuthProvider (session → JWT → user)
├── constants/                 site.ts, content.ts, districts.ts (64 districts)
├── lib/
│   ├── api/client.ts          Typed fetch wrapper (envelope, errors, Bearer token support)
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

## Verification notes (Phase 02)

Headless Chrome (CDP) checks passed for: guest navbar/4-step home, guest redirect with `next`, client validation, operator registration (64 districts + required farm name) with unverified banner and locked Add Batch, session persistence on reload, cross-role redirects, authenticated users bounced away from `/login`/`/register`, profile edit updating topbar/navbar live, verified operator banner removal/Add Batch unlock, logout clearing session, buyer registration + intended-page login redirect, wrong-password toast, custom 404, no horizontal overflow at 390px on `/`, `/login`, `/register`, mobile menu toggle. Lint passes with warnings only from React Compiler skipping components that use RHF `watch()`.

## Deployment

See `../planning/DEPLOYMENT.md`. Summary: Vercel project with root `krishihaat-client`, env `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_BETTER_AUTH_URL` pointing at the Render API.
