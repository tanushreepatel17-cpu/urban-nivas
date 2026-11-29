# Urban Nivas — Hyperlocal Property & Home Services Marketplace

**Tagline:** Find. List. Connect.  
**Positioning:** Neutral two-way digital bridge connecting property owners, buyers, tenants, disclosed brokers, builders, independent home-service providers, and service seekers.

---

## 1. Platform Business Boundary

Urban Nivas is **not** a construction contractor, interior design studio, real estate brokerage, or property developer. It does not hold user-to-user rent, deposits, or project escrow, conduct physical site visits, or guarantee third-party work. All deals, visits, and payments occur directly between users.

---

## 2. Architecture & Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 + Cormorant Garamond (`--font-serif`) & Geist (`--font-sans`)
- **Database & ORM:** PostgreSQL + Prisma (`v6.19.3`)
- **Localization:** English (`en`) and Hindi (`hi`) UI dictionary (`src/lib/i18n.ts`)
- **Authentication:** Mobile OTP challenge (`OtpChallenge`) + HMAC-SHA256 signed HTTP-only session cookie (`urban_nivas_session`)
- **Utilities:** QR generation (`qrcode`), deterministic two-way matching (`src/lib/marketplace.ts`), Hinglish/English natural-language query parser (`src/lib/nl-search.ts`), PII masking & duplicate/price signal detection (`src/lib/moderation.ts`)

---

## 3. Environment Variables (`.env.example`)

Copy `.env.example` to `.env` before running database migrations or production builds. Never commit `.env` or secrets.

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (`postgresql://USER:PASSWORD@HOST:5432/urban_nivas?schema=public`) |
| `NEXT_PUBLIC_APP_URL` | Canonical public URL (used in `sitemap.xml` and `robots.txt`) |
| `NEXT_PUBLIC_DEFAULT_CITY` | Default launch city slug (`indore`) |
| `SESSION_SECRET` | Random secret (min 16 chars; required in production) for OTP hashing & session cookies |
| `SMS_OTP_PROVIDER` | `"mock"` in non-production local development; configure real SMS provider for production |
| `CRON_SECRET` | Optional bearer header (`x-cron-secret`) for `/api/cron/expire-listings` |

---

## 4. Database Setup & Seeding

1. Install dependencies:
   ```powershell
   npm install
   ```
2. Configure `.env` from `.env.example`.
3. Run Prisma migrations and seed rollout cities (`Indore`, `Jabalpur`, `Sagar`, `Damoh`, `Bhopal`), localities (including `ITI`, `Adhartal`, `Ranjhi`, `Civil Lines`, etc.), and categories:
   ```powershell
   npx prisma generate
   npx prisma migrate dev --name init
   npm run db:seed
   ```
   *(Note: `prisma/seed.mjs` intentionally inserts no fake listings.)*

---

## 5. User Roles & Permissions (RBAC)

- `USER`: Single unified account capable of both offering and seeking properties/services, managing own listings (7-day availability reconfirmation, pause/resume/close), requesting/accepting contact consent, scheduling visits, submitting private quotations, and participating in conversations.
- `MODERATOR` / `ADMIN` / `SUPPORT`: Server-side RBAC checks on `/api/admin/*` (`overview`, `moderation`, `reports`) and `/api/cron/expire-listings` (`ADMIN` or `x-cron-secret`). All moderation and report decisions write to `ListingStatusHistory` and `AuditLog`.

---

## 6. Key API Routes

| Route | Methods | Purpose |
|---|---|---|
| `/api/auth/request-otp`, `/verify-otp`, `/me`, `/logout` | `POST`, `GET` | Throttled Mobile OTP login & signed HTTP-only sessions |
| `/api/listings` | `GET`, `POST` | Public active listings query; authenticated creation into `PENDING_MODERATION` with phone PII masking |
| `/api/listings/[id]` & `/api/listings/[id]/confirm` | `GET`, `PATCH`, `POST` | Listing detail, owner pause/resume/close, 7-day availability confirmation |
| `/api/listings/mine` | `GET` | Authenticated user's listings across statuses |
| `/api/contact-requests` | `GET`, `POST`, `PATCH` | Privacy-first contact consent (phone revealed only after acceptance + permission) |
| `/api/conversations`, `/api/conversations/[id]/messages` | `GET`, `POST` | Member-authorized in-app chat |
| `/api/quotations` | `GET`, `POST`, `PATCH` | Private service requirement quotes (rival quotes hidden from competing providers) |
| `/api/visits` | `GET`, `POST`, `PATCH` | Visit slot requests with overlap protection |
| `/api/professionals`, `/api/professionals/[slug]` | `GET`, `POST` | Independent provider directory & shareable portfolios |
| `/api/reviews`, `/api/reports`, `/api/favorites`, `/api/saved-searches` | `GET`, `POST`, `PATCH`, `DELETE` | Interaction feedback, abuse reporting, favorites, saved search alerts |
| `/api/promotions` | `GET`, `POST` | Proposed launch visibility plans & idempotent promotion orders |
| `/api/admin/overview`, `/moderation`, `/reports` | `GET`, `PATCH` | RBAC-protected admin metrics, listing moderation, and report resolution |
| `/api/cron/expire-listings` | `POST` | Stale listing expiry worker |

---

## 7. Testing & Verification

```powershell
npm test        # Unit tests (matching, NL search, PII masking, duplicate signals)
npm run lint    # ESLint checks
npm run build   # TypeScript + Next.js production build
npm run dev     # Start local development server
```

---

## 8. Known Limitations (Current Workspace State)

- **PostgreSQL `.env` Not Connected Yet:** While `prisma/schema.prisma` and all API routes are implemented and build cleanly, `.env` is not configured in this workspace, so live DB writes (OTP auth, posting persistence, chat, visits, moderation persistence) return `503` / `401` and have **not** been executed end-to-end against a live database yet.
- **Payment Gateway & SMS OTP Provider:** Configured as mock/pending-payment placeholders; real payment webhooks and SMS delivery require external provider keys and legal/compliance review before production launch.
- **Media Upload Pipeline:** Media storage (S3/R2) and EXIF metadata stripping for uploaded photos are not yet wired to an external object storage bucket.
