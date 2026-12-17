# PartCycle — v1

A two-sided marketplace for used phone and computer parts.

- **Sellers** send in devices they no longer need and get paid when the parts sell.
- **Buyers** (repair shops, agencies, companies) buy tested, graded parts.
- **Platform** earns a fee from **both sides** of every sale.

**Stack:** React (Vite) · Express.js · PostgreSQL. No Docker required.

The interface is **Arabic-first (RTL)** with a one-click English switch, and ships with
**light and dark themes**.

---

## Business model (v1)

Consignment with two-sided fees. All prices are in **Egyptian pounds (EGP)** — shown as
`ج.م` in Arabic and `EGP` in English.

| Who | Pays | When | How much |
|---|---|---|---|
| Buyer | Service fee | At checkout, added to item + shipping | **5%** of item total (+ flat EGP 75 shipping) |
| Seller | Commission | Only after the part sells, deducted from payout | **10%** of item total |
| Sellers | Listing | Never | Free |

Money flow:

1. Seller submits a device (no charge).
2. Admin reviews it and creates part listings linked to that seller.
3. Buyer pays at checkout → payment is **held** (demo payment in v1).
4. Buyer confirms delivery (or admin marks delivered) → payout becomes **eligible**.
5. Admin releases the payout → seller receives sale total − 10% commission.
6. Platform revenue = buyer fees + seller commissions from non-cancelled orders.

Fee rates live in `server/src/config.js` and `client/src/utils.js` (keep both in sync).
Cancelling an order restocks the listing and cancels its payout.

---

## Quick start (no Docker, no admin rights)

Requirements: **Node.js 18+** and npm. On Windows, `npm run db:setup` downloads a compact
PostgreSQL 17.12 build (~24 MB, from Maven Central) into `.postgres/` — it needs `curl.exe`
and either an xz-capable tar or Python 3. Nothing is installed system-wide.

```powershell
# 1. Install dependencies (root + server + client)
npm run install:all

# 2. One-time: initialize local PostgreSQL in .postgres/, start it, create the DB
npm run db:setup

# 3. Create tables and demo data
npm run db:init
npm run seed

# 4. Start API + web app together
npm run dev
```

Open **http://localhost:5173** (API runs on http://localhost:4000).

### Database connection (matches pgAdmin server `kareem`)

The app uses the project-local PostgreSQL server with these settings:

| Setting | Value |
|---|---|
| Host | `localhost` |
| Port | `5432` |
| User | `postgres` |
| Password | `Kareem55555` |
| Database | `PartCycle` |
| App URL (`server/.env`) | `postgres://postgres:Kareem55555@localhost:5432/PartCycle` |

TCP connections require the password (`scram-sha-256` in `.postgres/data/pg_hba.conf`).
In pgAdmin, register or edit server **kareem** with the values above — it will show the
`PartCycle` database with all tables and demo data.

Later, after a reboot, start the server again with `npm run db:start` (stop with
`npm run db:stop`, check with `npm run db:status`). `npm run db:ensure` creates the
`PartCycle` database if it is missing (user/password are read from `server/.env`).
To reset everything from scratch, delete `.postgres/`, run `npm run db:setup`, then
reset the `postgres` password to `Kareem55555` and run `npm run db:init` and `npm run seed`.
If port 5432 is busy, set `PG_LOCAL_PORT` for `scripts/pg.mjs` and update `DATABASE_URL`.

### Using your own PostgreSQL instead

Create a database named `PartCycle`, then set `DATABASE_URL` in `server/.env`
(for example `postgres://postgres:YOUR_PASSWORD@localhost:5432/PartCycle`), and run
`npm run db:init` and `npm run seed`. You can skip `npm run db:setup`.

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@partcycle.test` | `Admin123!` |
| Seller | `seller@partcycle.test` | `Seller123!` |
| Buyer | `buyer@partcycle.test` | `Buyer123!` |

The login page has one-tap buttons to fill these.

---

## Interface, language and theme

- **Arabic is the default language** (`dir="rtl"`, `lang="ar"`) and all pages, labels,
  statuses, dates and validation messages are translated. The globe button in the navbar
  switches to English (LTR) instantly; the choice is remembered in `localStorage`.
- **Light / dark theme** via the sun–moon button in the navbar. It defaults to your OS
  preference (`prefers-color-scheme`) and is remembered per browser.
- Typography uses **Cairo** (Google Fonts) with system fallbacks, so Arabic renders well on
  every platform.
- Translation strings live in `client/src/i18n.jsx` (`ar` and `en` dictionaries must stay in
  sync); theme tokens live at the top of `client/src/styles.css` (`:root` and
  `:root[data-theme='dark']`).

---

## What is included in v1

**Public / buyer**
- Arabic-first RTL interface with English toggle, light and dark themes
- Home page with search, how-it-works and fee explanation
- Catalog with search, category, part type, grade filters and sorting
- Listing detail with compatibility, grade, condition notes, quantity, live fee breakdown
- Demo checkout: creates the order, holds the payment, decrements stock
- My orders: totals, status, and "Confirm delivery"

**Seller**
- Submit a device (type, brand, model, condition, description, optional asking price)
- Track submission status (pending → inspection → offer → listed / rejected)
- See offers from the team and listing links
- Payouts table with sale share, 10% commission, net payout and status

**Admin**
- Dashboard: users, active listings, open submissions, orders, platform revenue, pending payouts
- Submissions: set status, offer and notes
- Listings: create (optionally linked to a submission/seller), edit price, stock, status
- Orders: shipped → delivered → completed, or cancelled (restock + cancel payout)
- Payouts: release eligible payouts (marks them paid)

**Backend**
- JWT auth (`bcryptjs` hashing), admin role guard
- PostgreSQL schema with constraints and indexes (`server/src/schema.sql`)
- All money stored as integer piasters (EGP × 100)
- Order + payout creation and cancellation in DB transactions with row locks

---

## Deliberately not real yet (next steps)

- **Payments are simulated.** Checkout always succeeds and creates a `demo_…` payment reference.
  No card is charged, no money moves. For production, integrate a marketplace payment provider
  (e.g. Stripe Connect) for: buyer charge, held funds, refunds, and seller payouts.
- **Shipping is flat EGP 75** — no carriers, labels or tracking. Add shipping integration and
  base shipping on weight/size later.
- **Payout release is manual** by admin. `payoutHoldDays` in config (7) is the intended
  auto-release delay after delivery (not automated in v1).
- No file uploads: listings/submissions accept an optional image URL; the UI shows a nice
  placeholder otherwise.
- No email notifications, password reset, email verification, 2FA, or rate limiting.
- No returns/disputes workflow (admin can cancel an order as a workaround).
- No KYC / stolen-device (IMEI) checks, tax handling, or real shipping address collection.

---

## Project structure

```
business/
├─ package.json             # root scripts (install, db, dev)
├─ scripts/
│  ├─ setup-db.ps1          # download compact PostgreSQL binaries + init/start/createdb
│  └─ pg.mjs                # ensure/start/stop/status helpers for local PostgreSQL
├─ .postgres/               # local database files (gitignored, created by db:setup)
├─ server/
│  ├─ .env                  # PORT, DATABASE_URL, JWT_SECRET
│  └─ src/
│     ├─ index.js           # Express app
│     ├─ config.js          # fees, shipping, port, secrets
│     ├─ db.js              # pg pool + transaction helper
│     ├─ auth.js            # JWT + auth/admin middleware
│     ├─ schema.sql         # users, submissions, listings, orders, payouts
│     ├─ db-init.js         # applies schema
│     ├─ seed.js            # demo users, submissions, listings
│     └─ routes/            # auth, listings, submissions, orders, payouts, admin
└─ client/
   ├─ index.html            # lang/dir/theme bootstrap (no flash of wrong theme)
   ├─ vite.config.js        # proxies /api → http://localhost:4000
   └─ src/
      ├─ App.jsx, main.jsx, api.js, auth.jsx, toast.jsx, utils.js, styles.css
      ├─ i18n.jsx           # Arabic + English dictionaries, RTL/LTR switching
      ├─ theme.jsx          # light/dark theme provider (OS default, persisted)
      ├─ components/        # Navbar, Footer, Protected, Icon, PartThumb, StatusBadge, ListingCard
      └─ pages/             # Home, Catalog, ListingDetail, Login, Register, Sell, Orders, Admin
```

## API overview

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | Log in |
| GET | `/api/auth/me` | user | Current user |
| GET | `/api/listings` | — | Active listings (`q`, `category`, `part_type`, `grade`, `sort`) |
| GET | `/api/listings/:id` | — | Listing detail |
| POST | `/api/submissions` | user | Submit a device |
| GET | `/api/submissions/mine` | user | My submissions |
| POST | `/api/orders` | user | Demo checkout |
| GET | `/api/orders/mine` | user | My orders |
| POST | `/api/orders/:id/confirm` | user | Confirm delivery → payout eligible |
| GET | `/api/payouts/mine` | user | My payouts |
| GET | `/api/admin/stats` | admin | Dashboard totals |
| GET/PATCH | `/api/admin/submissions`, `/api/admin/submissions/:id` | admin | Review submissions |
| GET/POST | `/api/admin/listings` | admin | List / create listings |
| PATCH | `/api/admin/listings/:id` | admin | Edit price/stock/status |
| GET | `/api/admin/orders` | admin | All orders |
| PATCH | `/api/admin/orders/:id` | admin | Change order status |
| GET | `/api/admin/payouts` | admin | All payouts |
| POST | `/api/admin/payouts/:id/release` | admin | Mark payout paid |

## Production notes

- Change `JWT_SECRET` in `server/.env`; never commit `.env`.
- Put the API behind HTTPS and serve the built client (`npm --prefix client run build`) from a static host.
- Move the fee constants to a server endpoint or env config so client and server cannot drift.
