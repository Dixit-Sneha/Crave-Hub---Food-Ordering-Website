# Crave Hub

A full-stack food ordering web application built with Next.js 16 (App Router), React 19, TypeScript, Prisma, NextAuth.js, and Razorpay integration. Users can browse restaurants by cuisine or search query, manage a persistent cart, authenticate with hashed credentials, place server-validated orders, and track order status from their dashboard.

## Features

- **Authentication & Route Protection**: Email/password registration and sign-in via NextAuth.js (`CredentialsProvider`, `bcryptjs` hashing) with JWT sessions and route protection in `src/proxy.ts`.
- **Restaurant & Menu Discovery**: Browse restaurants, filter by cuisine (`Italian`, `Indian`, `Chinese`, `Fast Food`, `Healthy`, `Japanese`, `Mexican`, `Cafe`), or search by name, cuisine, or address.
- **Persistent Cart**: Cross-restaurant safeguard and localStorage-backed cart state via `useSyncExternalStore` in `src/context/CartContext.tsx`.
- **Server-Validated Order & Payment Flow**:
  - `POST /api/payments/create-order` validates items with Zod, loads authoritative menu prices from Prisma/SQLite, computes totals server-side, creates `Order` + `OrderItem` records, and initializes a Razorpay order (with explicit local sandbox fallback when `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` are unset in non-production).
  - `POST /api/payments/verify` enforces session authentication, order ownership checks, Razorpay order ID matching, and constant-time HMAC-SHA256 signature verification.
- **Customer Dashboard**: Displays live active order count, total order count, saved address status, and order history with item summaries and status tracking.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Authentication | NextAuth.js v4 (`CredentialsProvider`, JWT) + `bcryptjs` |
| Database | Prisma ORM v6 + SQLite |
| Validation | Zod |
| Payments | Razorpay Node SDK (with local sandbox mode) |
| Styling & Icons | CSS custom properties (`globals.css`), Lucide React |

## Project Structure

```text
Crave-Hub---Food-Ordering-Website/
├── .github/workflows/ci.yml   # Lint, typecheck, unit tests, and production build CI
├── prisma/
│   ├── schema.prisma          # User, Restaurant, MenuItem, Order, OrderItem, Review models
│   └── seed.ts                # Demo user and 8-restaurant catalog seed script
├── src/
│   ├── app/
│   │   ├── (auth)/            # /login and /register pages
│   │   ├── api/auth/          # NextAuth handler and /api/auth/register
│   │   ├── api/payments/      # /api/payments/create-order and /api/payments/verify
│   │   ├── checkout/          # Authenticated checkout and sandbox payment modal
│   │   ├── dashboard/         # Overview metrics and order history
│   │   └── restaurants/       # Restaurant directory and [slug] menu views
│   ├── components/            # Navbar, HeroSection, CuisineCarousel, Footer, Providers
│   ├── context/               # CartContext
│   ├── lib/                   # auth.ts, db.ts, orders.ts, razorpay.ts
│   ├── types/                 # NextAuth module augmentation
│   └── proxy.ts               # Auth/protected route proxy
├── tests/                     # Unit tests for order pricing & Razorpay signature verification
├── .env.example               # Required environment variables template
├── CONTRIBUTING.md
└── SECURITY.md
```

## Setup & Local Development

1. **Install dependencies:**
   ```bash
   npm ci
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and set a strong `NEXTAUTH_SECRET`.

3. **Initialize and seed the SQLite database:**
   ```bash
   npx prisma generate
   npx prisma db push
   npx prisma db seed
   ```
   The seed script creates a demo customer account (`test@cravebite.com` / `password123`) and 8 sample restaurants.

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Visit `http://localhost:3000`.

## Scripts & Verification

```bash
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript compiler check (tsc --noEmit)
npm test           # Run unit tests (node:test via tsx)
npm run build      # Create production Next.js build
```

## Limitations & Scope

- Live Razorpay Checkout browser widget integration is not enabled in the frontend modal; the checkout flow currently supports Razorpay order creation and local sandbox confirmation (`RAZORPAY_SANDBOX_MODE=true`).
- Dashboard sidebar links for "Addresses" and "Profile" are UI placeholders pending dedicated profile-management pages.
- SQLite (`file:./dev.db`) is intended for local development; switch the Prisma datasource provider to PostgreSQL before multi-instance production deployment.
