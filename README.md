# Crave Hub

A full-stack food ordering web application built with Next.js 16 (App Router), React 19, TypeScript, Prisma, NextAuth.js, and Razorpay integration. Customers can search and filter restaurants, browse menus, read and post verified restaurant reviews, manage a persistent cart and delivery profile, place server-validated orders, and track order status in their dashboard.

## Features

- **Authentication & Route Protection**: Email/password registration and login via NextAuth.js (`CredentialsProvider`, `bcryptjs` hashing) with JWT sessions and route protection in `src/proxy.ts`.
- **Restaurant Discovery & Customer Reviews**: Filter restaurants by cuisine (`Italian`, `Indian`, `Chinese`, `Fast Food`, `Healthy`, `Japanese`, `Mexican`, `Cafe`), search by name/cuisine/address, inspect categorized menus, and post authenticated 1-to-5 star reviews (`POST /api/reviews`) that recalculate restaurant ratings atomically.
- **Persistent Cart & Checkout**: Cross-restaurant safeguard, inline quantity/removal controls, saved address pre-fill from `/api/user/profile`, and localStorage-backed cart state via `useSyncExternalStore`.
- **Server-Validated Order & Payment Flow**:
  - `POST /api/payments/create-order` validates items with Zod, loads authoritative `MenuItem` prices from Prisma/SQLite, computes totals server-side, creates `Order` + `OrderItem` rows, and initializes a Razorpay order (with explicit local sandbox fallback when `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` are unset in non-production).
  - `POST /api/payments/verify` enforces session authentication, order ownership checks, Razorpay order ID matching, and constant-time HMAC-SHA256 signature verification.
- **Customer Dashboard**: Live active/total order metrics, order history with item breakdowns and status progress tracking, plus working `/dashboard/profile` and `/dashboard/addresses` settings pages (`GET/PATCH /api/user/profile`).
- **Operational Readiness**: `GET /api/health` database connectivity probe, security response headers in `next.config.ts`, multi-stage non-root `Dockerfile`, and GitHub Actions CI.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Authentication | NextAuth.js v4 (`CredentialsProvider`, JWT) + `bcryptjs` |
| Database | Prisma ORM v6 + SQLite |
| Validation | Zod |
| Payments | Razorpay Node SDK (with local sandbox mode) |
| Styling & Icons | CSS custom properties (`globals.css`), Lucide React |

## API Endpoints

- `GET /api/health` - Database connectivity health check (`200` or `503`)
- `POST /api/auth/register` - User registration (`bcryptjs` cost 12 + Zod validation)
- `GET/POST /api/auth/[...nextauth]` - NextAuth session and credentials endpoints
- `GET/PATCH /api/user/profile` - Authenticated profile and default address management
- `POST /api/reviews` - Authenticated restaurant review creation with transactional rating aggregation
- `POST /api/payments/create-order` - Authoritative DB-priced order and Razorpay order initialization
- `POST /api/payments/verify` - Authenticated ownership + Razorpay HMAC-SHA256 signature verification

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

## Docker Build

```bash
docker build -t crave-hub:latest .
docker run -p 3000:3000 --env-file .env crave-hub:latest
```

## Scripts & Verification

```bash
npm run lint       # Run ESLint
npm run typecheck  # Run TypeScript compiler check (tsc --noEmit)
npm test           # Run unit tests (node:test via tsx)
npm run build      # Create production Next.js build
```

## License

MIT License - see [LICENSE](LICENSE).
