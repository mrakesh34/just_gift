# Krishiv Enterprise Workspace Guidelines

## Listing Products from Links
Whenever the user shares Amazon India product links (`amzn.in` or `amazon.in`) to add products to the storefront, follow the full workflow in `.agents/skills/import-amazon-products/SKILL.md`:

1. Fetch canonical URLs, ASINs, titles, prices, specs, highlights, and images; deduplicate against existing catalogue items and within the batch.
2. Calculate price using **Amazon price + 20% rounded up to the next `*99`** (`pricePaise`).
3. Download 4 local images into `public/images/products/` keeping **Image 1 (`-1.jpg`) HD** and **Images 2–4 compact (`_SL600_`)**.
4. Add clean product entries to `lib/catalogue/products.ts` (matching valid `PRODUCT_CATEGORIES`, clean specs without seller spam/SKU jargon, `isSampleCatalogueItem: false`).
5. Run `npm run seed`, sync `products` and `product_inventory` to Supabase (`node .agents/skills/import-amazon-products/scripts/sync-supabase.mjs`), and verify with `npm run typecheck && npm run lint && npm test && npm run build`.
