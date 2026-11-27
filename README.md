# The Gifting Edit — Executive Gifting & Lifestyle E-Commerce (India)

A production-minded, responsive D2C e-commerce platform built for the Indian market (`INR ₹`) supporting both **curated executive gift kits** and **individual premium accessories** (watches, leather bags & backpacks, wallets, desk essentials, stationery, travel accessories, and corporate hampers).

> **Important Pre-Launch Notice**
> - Product listings in `lib/catalogue/products.ts` and `supabase/seed.sql` are **illustrative sample catalogue entries**. Replace them with verified sourced inventory, dimensions, materials, and warranty terms before accepting commercial orders.
> - Business identity placeholders (`entityName`, `gstin`, `registeredAddress`, support phone) live in `lib/config/brand.ts` and must be updated prior to live launch.
> - Tax configuration (`COMMERCE_TAX_RATE_BPS`, `COMMERCE_TAX_INCLUSIVE`) defaults to `0` bps placeholder and must be reviewed with a Chartered Accountant before live sales.
> - Product and editorial PNG plates in `public/images/` are clearly identified **illustrative studio placeholder visuals** ready to be replaced with licensed studio photography.

---

## Architecture Overview

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, Lucide icons, `next/font` (`Cormorant Garamond`, `Plus Jakarta Sans`, `JetBrains Mono`).
- **Backend:** Next.js Route Handlers (`app/api/**`) handling server-side cart/price validation in **integer paise**, atomic stock reservation, single-gateway online checkout (Cashfree or Razorpay) plus Cash on Delivery (COD), raw-body webhook signature validation, secure guest tracking lookup, and Brevo transactional emails.
- **Database:** Supabase PostgreSQL (`supabase/migrations/001_initial_schema.sql` & `supabase/migrations/002_cod_and_single_gateway.sql`) with Row Level Security (RLS) enabled on every table, atomic SQL reservation/confirmation RPCs (`create_order_with_reservations`, `confirm_order_payment`, `release_order_reservations`, `release_expired_reservations`), and no custom admin dashboard in Version 1.
- **Local Test Mode:** When Supabase or payment gateway API keys are not supplied in non-production (`PAYMENT_ENV=sandbox`), the storefront uses an in-memory local sandbox store and a transparent gateway simulator (`/checkout/sandbox-simulator`) that exercises the real server-side reconciliation pipeline without fabricating credentials. Production mode (`PAYMENT_ENV=production`) strictly disables simulation and fails fast if keys are missing.

---

## 1. Running Locally

### Prerequisites
- Node.js 20+ (tested on Node v26.13.1 / npm 11.20.0)

### Setup Steps
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy the example environment file:
   ```bash
   cp .env.example .env.local
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env.local`)*
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000).

### Verification Commands
```bash
npm test        # Run Vitest unit & payment/inventory integration tests
npm run typecheck
npm run lint
npm run build
```

---

## 2. Creating & Configuring a Supabase Project

1. Create a free/pro project at [supabase.com](https://supabase.com).
2. In **Project Settings → API Keys**, copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **Publishable key** (`sb_publishable_...` or legacy `anon`) → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - **Secret key** (`sb_secret_...` or legacy `service_role`) → `SUPABASE_SECRET_KEY` (keep strictly server-side; **never** prefix with `NEXT_PUBLIC_`)
3. Add these variables to `.env.local` (and Vercel project environment variables).

### Running SQL Migrations & Seeding Sample Catalogue
1. Open the **SQL Editor** inside your Supabase Dashboard.
2. Run the contents of `supabase/migrations/001_initial_schema.sql`, `supabase/migrations/002_cod_and_single_gateway.sql`, and `supabase/migrations/003_auth_profile_and_cancellation.sql` in order to create all tables, RLS policies, auth/profile tables, and atomic inventory/cancellation functions.
3. Run the full contents of `supabase/seed.sql` to seed products and SKU inventory rows (regenerate anytime via `npm run seed`).

---

## 3. Payment Gateway Setup (Cashfree & Razorpay)

### A. Sandbox / Test Mode Setup
Ensure `PAYMENT_ENV=sandbox` in `.env.local`.

#### Cashfree Sandbox
1. Sign in to the [Cashfree Merchant Dashboard](https://merchant.cashfree.com/) and switch to **Test / Sandbox** mode.
2. Under **Developers → Payment Gateway → API Keys**, generate Test App ID and Secret Key.
3. Set in `.env.local`:
   ```env
   PAYMENT_ENV=sandbox
   CASHFREE_ENV=sandbox
   NEXT_PUBLIC_CASHFREE_ENV=sandbox
   CASHFREE_API_VERSION=2025-01-01
   CASHFREE_APP_ID=your_sandbox_app_id
   CASHFREE_SECRET_KEY=your_sandbox_secret_key
   CASHFREE_WEBHOOK_SECRET=your_sandbox_secret_key
   ```

#### Razorpay Test Mode
1. Sign in to the [Razorpay Dashboard](https://dashboard.razorpay.com/) and ensure **Test Mode** is toggled on.
2. Under **Account & Settings → API Keys**, generate a Test Key ID (`rzp_test_...`) and Key Secret.
3. Set in `.env.local`:
   ```env
   PAYMENT_ENV=sandbox
   NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
   RAZORPAY_KEY_SECRET=your_test_key_secret
   RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
   ```

### B. Configuring Webhooks
Both gateways must point to your deployed HTTPS URL (or a tunnel such as ngrok during local sandbox testing):

- **Cashfree Webhook URL:** `https://your-domain.com/api/webhooks/cashfree`
  - Dashboard path: **Developers → Webhooks → Payment Gateway**
  - Subscribe to: `PAYMENT_SUCCESS_WEBHOOK`, `PAYMENT_FAILED_WEBHOOK`, `PAYMENT_USER_DROPPED_WEBHOOK`, `REFUND_STATUS_WEBHOOK`
  - API Version: `2025-01-01`
  - Verification method: `Base64(HMAC_SHA256(x-webhook-timestamp + rawBody, CASHFREE_WEBHOOK_SECRET))`

- **Razorpay Webhook URL:** `https://your-domain.com/api/webhooks/razorpay`
  - Dashboard path: **Account & Settings → Webhooks → Add New Webhook**
  - Set a strong **Secret** matching `RAZORPAY_WEBHOOK_SECRET`
  - Subscribe to: `order.paid`, `payment.captured`, `payment.failed`, `refund.processed`
  - Verification method: `Hex(HMAC_SHA256(rawBody, RAZORPAY_WEBHOOK_SECRET))`

---

## 4. Transactional Emails (Brevo)

1. Create an API key at [brevo.com](https://www.brevo.com) and verify your sender domain/email.
2. Set `BREVO_API_KEY` and `EMAIL_FROM` in `.env.local` / Vercel.
3. If `BREVO_API_KEY` is omitted, checkout and payment reconciliation continue to function normally and log skipped email sends safely. Online payment confirmation emails are sent **only** after server-side payment verification marks the order `paid`, and COD orders send confirmation upon server-side order creation.

---

## 5. Deploying to Vercel & Activating Live Payments

### Deploying to Vercel
1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the repository in [Vercel](https://vercel.com).
3. Configure all environment variables from `.env.example` under **Project Settings → Environment Variables**.
4. Set `NEXT_PUBLIC_SITE_URL` to your canonical `https://...` production domain.
5. Deploy (`next build` runs automatically).

### Checklist Before Enabling Live Payments (`PAYMENT_ENV=production`)
> **Do not assume a gateway is active merely because credentials are entered.** Both Cashfree and Razorpay require merchant KYC verification, website policy review, and live-mode activation approval from the gateway provider.

1. Replace all sample products in `lib/catalogue/products.ts` and `supabase/seed.sql` with verified inventory, genuine pricing, and real studio photography.
2. Update `lib/config/brand.ts` with your registered legal entity name, registered Indian address, GSTIN, and verified support phone/emails.
3. Confirm GST treatment (`COMMERCE_TAX_RATE_BPS`, `COMMERCE_TAX_INCLUSIVE`) with your Chartered Accountant.
4. Set a cryptographically strong `ORDER_TOKEN_SECRET` (32+ random characters).
5. Ensure Supabase URL + `SUPABASE_SECRET_KEY` are configured in production.
6. Switch `PAYMENT_ENV=production`, `CASHFREE_ENV=production`, `NEXT_PUBLIC_CASHFREE_ENV=production`, and replace all sandbox keys with approved **Live** Cashfree credentials and **Live** Razorpay keys (`rzp_live_...`) plus production webhook secrets.
7. Test a ₹1–₹10 live end-to-end verification order and confirm both webhook delivery (`200 OK`) and `orders`/`payments`/`product_inventory` updates in Supabase.

---

## 6. Operational Workflows (Via Supabase Dashboard — No Admin Panel)

### Updating Product Information
1. Edit the centralized catalogue in `lib/catalogue/products.ts` (names, descriptions, specs, variants, prices in paise, images).
2. Re-run `node scripts/generate-seed.mjs` to update `supabase/seed.sql`, and run the upsert statements in the Supabase SQL Editor (or edit rows in **Table Editor → `products`**).
3. Redeploy to Vercel so static product/collection pages and server price checks reflect the changes.

### Updating Inventory Stock
1. Open **Supabase Dashboard → Table Editor → `product_inventory`**.
2. Locate the target `sku` and update `stock_quantity`. Available stock equals `stock_quantity - reserved_quantity`.

### Viewing & Fulfilling Customer Orders
1. Open **Supabase Dashboard → Table Editor**:
   - **`orders`**: Filter `payment_status = 'paid'` and `order_status = 'confirmed'`. View customer shipping address, gift message, gift wrap flag, and totals.
   - **`order_items`**: Filter by `order_id` to inspect purchased SKUs and quantities.
   - **`payments`**: Inspect provider (`cashfree` / `razorpay`), `provider_order_id`, `provider_payment_id`, and `verified_at`.
   - **`shipments`**: Update `carrier`, `tracking_number`, `tracking_url`, `shipping_status` (`packed`, `dispatched`, `in_transit`, `delivered`), and `dispatched_at`. Update `orders.order_status` accordingly (`processing`, `dispatched`, `delivered`). Customers immediately see updated tracking status via `/order` and their secure tracking link.
