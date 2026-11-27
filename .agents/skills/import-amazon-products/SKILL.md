---
name: import-amazon-products
description: >-
  Use this skill whenever the user pastes one or more Amazon India product URLs
  (amzn.in/d/... or amazon.in/.../dp/...) to add to the Krishiv Enterprise storefront.
  Handles fetching metadata, deduplicating ASINs/links, computing store pricing (+20% rounded
  up to next *99), downloading HD primary + compact 600px secondary images, updating the
  catalogue, regenerating supabase/seed.sql, syncing Supabase inventory, and verifying builds.
---

# Import Amazon Products Workflow

Follow this exact procedure whenever the user provides Amazon India links (`amzn.in` or `amazon.in`) to list new products in the store.

## Workflow Steps

1. **Fetch & Inspect Product Data**
   Run the helper script with one or more URLs:
   ```bash
   node .agents/skills/import-amazon-products/scripts/fetch-amazon.mjs <url1> <url2> ...
   ```
   This resolves short links to canonical URLs & ASINs, extracts titles, MRP/selling prices, highlights, specs, breadcrumbs, and high-res image URLs, writing results to `/tmp/amzn_fetch_latest.json` (or `.gemini` scratch dir via `--out`).

2. **Deduplicate**
   - Check each fetched `asin` / `shortUrl` / `finalUrl` against both other URLs in the same batch and existing entries in [`lib/catalogue/products.ts`](../../../lib/catalogue/products.ts) (`sourceUrl` and model/SKU).
   - Never add duplicate product `id`, `slug`, or `sku` values; report any duplicate links clearly in the final summary.

3. **Compute Authoritative INR Store Pricing**
   - Formula: `storePriceRupees = ceil((ceil(amazonPriceRupees * 1.20) - 99) / 100) * 100 + 99` (round **+20%** up to the next `*99` price point).
   - Store `sourcePricePaise = amazonPriceRupees * 100` and `pricePaise = storePriceRupees * 100`.
   - Set `sourceUrl` to the user's link and `isSampleCatalogueItem: false`.

4. **Download Images (HD Primary + Compact Secondary)**
   - Save **4** product images per product under `public/images/products/<kebab-prefix>-{1..4}.jpg`:
     - **Image 1 (`-1.jpg`, primary):** keep full high resolution (`_SL1100_` / `_SL1500_` / original `hiRes`).
     - **Images 2–4 (`-2.jpg` to `-4.jpg`, secondary):** request compact `600px` images from Amazon CDN by replacing `._SL\d+_\.` with `._SL600_.` to minimize Git repository weight and page load latency.
   - Verify no downloaded image is empty or HTML-blocked before continuing.

5. **Add Clean Entries to [`lib/catalogue/products.ts`](../../../lib/catalogue/products.ts)**
   - Map `category` strictly to a valid value in `PRODUCT_CATEGORIES` (`Executive Gift Sets`, `Watches`, `Bags and Backpacks`, `Leather Wallets`, `Premium Office Accessories`, `Desk Essentials`, `Stationery`, `Travel Accessories`, `Personal Accessories`, `Corporate Gifts`).
   - Map `recipient` (`"him"`, `"her"`, `"unisex"`, `"corporate"`) and `occasions` from `PRODUCT_OCCASIONS`.
   - Use `productType: "gift_kit"` (with populated `kitDetails`) for multi-piece gift sets, otherwise `"single_product"`.
   - Clean up any noisy Amazon seller specs (`Best Sellers Rank`, `Importer Contact`, apparel noise, HTML entities).
   - Keep `shortDescription` crisp and customer-friendly (no SKU text or developer language).

6. **Regenerate Seed & Sync Supabase Database**
   ```bash
   npm run seed
   node .agents/skills/import-amazon-products/scripts/sync-supabase.mjs
   ```
   This updates [`supabase/seed.sql`](../../../supabase/seed.sql) and upserts `public.products` + `public.product_inventory` on the live Supabase project using `.env.local` credentials.

7. **Verify & Summarize**
   Run full checks:
   - `npm run typecheck`
   - `npm run lint`
   - `npm test`
   - `npm run build`
   Present a concise markdown table of all added products (Product Name, Category, Source Price, Store Price) and note any duplicate links skipped.
