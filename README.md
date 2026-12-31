# KrishiHaat Client

Web client for **KrishiHaat** — Assignment 10, Category 0008, Farm-to-Home Harvest Pre-Order Platform.

Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4 + shadcn/ui conventions + Framer Motion + Lucide + React Hook Form + Zod + Sonner + Recharts + BetterAuth client.

## Phase 04 status (public website + all three dashboards complete)

Implemented and verified against the real Phase 03 server APIs.

### Role dashboards (buyer, operator, admin)

All dashboard placeholder panels and mock data have been removed. Every figure shown comes from the existing authenticated APIs (MongoDB aggregation for stats and admin charts), with shared loading skeletons, error/retry states, empty states, toasts, confirmation dialogs, status badges and responsive desktop-table / mobile-card layouts (desktop table at `lg+`, stacked cards below).

- **Buyer (`/dashboard/user`, `/orders`, `/payments`):** overview cards (Total Orders, Active Orders = confirmed + dispatched, Total Kg Purchased from paid orders, Total Spent from VALID payments); order history with All / Confirmed / Dispatched / Delivered / Cancelled / Failed / Pending status filters and payment-status badges; payment history with VALID / FAILED / CANCELLED filters and transaction details. Only the signed-in buyer's records are returned by the API.
- **Operator (`/dashboard/operator`, `/add-batch`, `/my-batches`, `/my-batches/[id]`):** verification banner for unverified operators (Add Batch blocked); overview stats (Total Batches, Open Batches, Total Kg Sold, Total Revenue from VALID payments); Add Batch form with active-crop dropdown, read-only operator identity, validated harvest date/kg/money fields and real ImgBB upload with URL fallback; My Batches with status filters and actions — Edit only while `open` (blocks `totalKg` below already-sold kg), Delete only when no confirmed orders (server-enforced), Mark Dispatched (`open → dispatched`), Mark Delivered (`dispatched → delivered`), Cancel Batch (`open → cancelled`, confirmation warns confirmed orders become Refund Pending) and View Orders; batch orders page with summary (total orders, total kg sold, kg left, revenue), buyer contact/delivery details and status/payment filters.
- **Admin (`/dashboard/admin`, `/crops`, `/users`, `/batches`, `/transactions`):** overview stats matched against `GET /api/admin/stats` plus two Recharts bar charts (valid revenue by crop category, orders per month) fed by the MongoDB `chartData` aggregation; master crop list with add/edit modal, deactivate/activate toggle, delete confirmation and honest `CROP_IN_USE` error when a crop is used by a batch; user management with role filter and Verify / Unverify operator (buyers have no verification control); read-only all-batches table with search, status and category filters; transactions table with VALID / FAILED / CANCELLED filters, `tranId` search and total valid revenue card.
- **Image uploads:** `ImageUploader` posts the selected file (JPEG/PNG/WebP/GIF, max 5 MB) as multipart `image` to `POST /api/uploads/image` with the Bearer JWT. When the server has no ImgBB key it returns 503 `UPLOAD_NOT_CONFIGURED`; the UI shows that real error as a toast/inline message and never sets a fake URL — the operator can paste an image URL instead.
- **Shared dashboard layer:** `src/lib/api/dashboard.ts` + `src/types/dashboard.ts`, `useResource` (keyed snapshot, `AbortController`, reload), `StatusBadge`, `EmptyState`/`ErrorState`/`TableSkeleton`/`StatCardsSkeleton`, `TableWrap`/`Th`/`Td`/`MobileList`, `Modal` + `ConfirmDialog` (Escape/backdrop close), `BatchForm`, `CropFormModal`, `BatchOrdersView`. `apiFetch` also accepts `formData`.

### Public website

- **Homepage (`/`)**: official hero with **Browse Harvests** (`/batches`) and **Sell Your Harvest** (`/register`) buttons, Motion animation, trust strip, and a live **Latest harvests** section that loads the 6 newest open batches with stock remaining from `GET /api/batches/latest` (skeleton, error, empty and retry states). Followed by the official 4-step workflow, an extra **Crops in season** section (6 category tiles linking to `/batches?category=...`), audience panels, platform pillars and closing CTA.
- **Marketplace (`/batches`)**: server-side search (batch title or crop name), category and district filters, sort (`Harvest date soonest`, `Price: low to high`, `Price: high to low`), 9 batches per page with numbered pages and Previous/Next. All state lives in the URL so it survives reload and deep links; search is debounced and every query change resets to page 1. Responsive 3/2/1 equal-height card grid with skeleton, error, no-results and clear-filters states.
- **Batch detail (`/batches/[id]`)**: photograph, harvest facts, live inventory progress, verified operator summary, breadcrumb and Not Found / error states. The pre-order panel applies availability gates (sold out, harvest date passed, dispatched/delivered/cancelled) and role gates (guests get login/register with `?next=/batches/[id]`; operator/admin accounts are told pre-orders are buyer-only). Buyers get a real form: read-only name/email, editable phone, 64-district delivery dropdown, address and whole-kilogram quantity with quick Min/Half/Max chips, live `quantity × pricePerKg + deliveryCharge` BDT summary, client validation and server field-error mapping. Submitting calls `POST /api/orders` and hands the created **pending / unpaid** order to `CheckoutPanel`.
- **Checkout hand-off UI**: shows the order summary, credentials and pending/unpaid status with an honestly disabled “Pay with SSLCommerz — coming soon” button. It never simulates payment success; SSLCommerz sandbox payment and the atomic stock decrement arrive in Phase 05.
- **About (`/about`)** rewritten with the farm-to-home story, 4-step workflow, buyer/operator/admin roles, trust values, platform pillars and CTAs. **Footer** refreshed with current feature badges, quick links, six category links, contact, new X logo and live platform status. Custom 404, loading and error boundaries kept polished.
- Auth, protected dashboard shell and profile continue to work from Phase 02; SSLCommerz payment initiation/result pages (Phase 05), Gemini AI and seed data (Phase 06) arrive in later phases.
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
| `/dashboard/user` (+ `/orders`, `/payments`) | Role `user` | Live stats, order history with status filters, payment history |
| `/dashboard/operator` (+ `/add-batch`, `/my-batches`, `/my-batches/[id]`) | Role `operator` | Stats, Add Batch (verified only), batch management/status actions, batch buyer orders |
| `/dashboard/admin` (+ `/crops`, `/users`, `/batches`, `/transactions`) | Role `admin` | Stats + Recharts charts, crop CRUD, verify operators, read-only batches, transactions |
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
│   ├── dashboard/             DashboardShell, StatCard, StatusBadge, states, TableShell, Modal/ConfirmDialog, ImageUploader, BatchForm, CropFormModal, BatchOrdersView
│   └── providers/             AuthProvider (session → JWT → user)
├── constants/                 site.ts, content.ts, districts.ts (64 districts)
├── hooks/
│   └── use-resource.ts        Keyed, abortable data loader with reload for dashboard pages
├── lib/
│   ├── api/client.ts          Typed fetch wrapper (envelope, errors, Bearer token, FormData support)
│   ├── api/batches.ts         Public batches list/latest/detail + create order calls
│   ├── api/dashboard.ts       Authenticated dashboard APIs (stats, my orders/payments, operator batches, admin crops/users/batches/payments, upload)
│   ├── format.ts              BDT, kg, harvest date and countdown formatting
│   ├── crop-images.ts         Local/ImgBB image resolution and category fallbacks
│   ├── auth/client.ts         BetterAuth browser client
│   ├── auth/types.ts          AuthUser, roles, labels, dashboard path, initials
│   ├── env.ts                 Zod-validated public env
│   ├── motion.ts, utils.ts
└── types/
    ├── api.ts
    └── dashboard.ts           Dashboard response types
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

### Phase 04 dashboards (buyer, operator, admin)

- `npm run typecheck` passed; `npm run lint` exit 0 (0 errors, same 2 pre-existing React Compiler warnings for RHF `watch()` in register/profile); `npm run build` compiled successfully under Cache Components with 23 routes including `/dashboard/operator/my-batches/[id]` (partial prerender).
- Headless Chrome CDP script against the production build (`npm start`) + compiled API on `:5000` + local MongoDB: **29/29 UI checks passed** and **7/7 API contract checks passed**.
- Coverage: buyer stats (6 orders, 2 active, 470 kg, BDT 48,950) + reload persistence; order status filters (All 6, Confirmed 1, Dispatched 1, Delivered 2, Cancelled 1, Pending 1, Failed empty + clear filter); payment filters (VALID 5, FAILED 1, CANCELLED 1); mobile cards and no horizontal overflow; buyer redirected away from `/dashboard/admin`; unverified operator gets banner, zeroed stats, blocked Add Batch page and no Add CTA; verified operator stats (6 batches, 4 open, 520 kg, BDT 53,000), My Batches filters, edit modal prefill + "cannot be lower than the 300 kg already sold" guard + Escape close, server-blocked delete with honest toast, successful edit and delete, `open → dispatched → delivered` locked at final state, cancel confirmation warning Refund Pending and cascading confirmed order to `cancelled`/`refund_pending` while keeping the VALID payment, batch orders summary (4 orders, 300 kg sold, 700 kg left, BDT 31,150) with buyer details and filters; Add Batch upload surfaces the real 503 upload error without faking a URL, client validation, then creates a real `open` batch; post-mutation stats (6 batches, 2 open, 470 kg, BDT 53,000); admin stats equal to `GET /api/admin/stats`, both Recharts charts rendered from aggregation (`role="img"` labels, bars present), crop add/edit/duplicate error/toggle/delete and `CROP_IN_USE` rejection, user role filter + Verify/Unverify persisted to DB, admin batches read-only search + status/category filters (6 tagged batches, dispatched 1, open+Fruit 2), transactions total valid revenue equal to API, VALID/FAILED filters and `tranId` search; mobile cards/no overflow on every admin page; admin redirected away from buyer dashboard; guest sent to `/login?next=...`; 0 uncaught exceptions and 0 unexpected 5xx.
- API contract checks: dashboard endpoints return 401 without a token; buyer receives 403 on `/operator/stats` and `/admin/stats`; unverified operator `POST /api/batches` → 403 `OPERATOR_NOT_VERIFIED`; multipart `POST /api/uploads/image` → 503 `UPLOAD_NOT_CONFIGURED`; buyer/operator stats and operator batch-orders responses match seeded fixtures.
- All users, sessions/accounts, crops, batches, orders and payments created by the script were removed afterwards.
- Not verifiable locally: live ImgBB upload (no `IMGBB_API_KEY` configured) — upload UI/API fail honestly with 503 and URL entry remains available.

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
