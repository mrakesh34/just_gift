import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const productsModuleUrl = pathToFileURL(
  path.resolve(process.cwd(), "lib/catalogue/products.ts")
).href;
const { SAMPLE_CATALOGUE } = await import(productsModuleUrl);

const envPath = path.resolve(process.cwd(), ".env.local");
if (!fs.existsSync(envPath)) {
  console.error("Missing .env.local at project root.");
  process.exit(1);
}

const envMap = {};
for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const idx = trimmed.indexOf("=");
  if (idx === -1) continue;
  const k = trimmed.slice(0, idx).trim();
  const v = trimmed.slice(idx + 1).trim().replace(/^"(.*)"$/, "$1");
  envMap[k] = v;
}

const baseUrl = envMap.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = envMap.SUPABASE_SECRET_KEY || envMap.SUPABASE_SERVICE_ROLE_KEY;

if (!baseUrl || !secretKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env.local");
  process.exit(1);
}

const headers = {
  apikey: secretKey,
  Authorization: `Bearer ${secretKey}`,
  "Content-Type": "application/json",
  Prefer: "resolution=merge-duplicates,return=minimal",
};

const productRows = SAMPLE_CATALOGUE.map((p) => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  product_type: p.productType,
  category: p.category,
  subcategory: p.subcategory,
  price_paise: p.pricePaise,
  compare_at_price_paise: p.compareAtPricePaise ?? null,
  published: p.published,
  featured: p.featured,
  created_at: p.createdAt,
}));

const pRes = await fetch(`${baseUrl}/rest/v1/products?on_conflict=id`, {
  method: "POST",
  headers,
  body: JSON.stringify(productRows),
});

if (!pRes.ok) {
  console.error("Products upsert failed:", pRes.status, await pRes.text());
  process.exit(1);
}

const invRows = [];
for (const p of SAMPLE_CATALOGUE) {
  for (const v of p.variants) {
    invRows.push({
      sku: v.sku,
      product_id: p.id,
      variant_label: v.label,
      stock_quantity: v.seedStock,
    });
  }
}

const iRes = await fetch(`${baseUrl}/rest/v1/product_inventory?on_conflict=sku`, {
  method: "POST",
  headers: {
    ...headers,
    Prefer: "resolution=ignore-duplicates,return=minimal",
  },
  body: JSON.stringify(invRows),
});

if (!iRes.ok) {
  console.error("Inventory sync failed:", iRes.status, await iRes.text());
  process.exit(1);
}

console.log(
  `Synced ${productRows.length} products and ${invRows.length} SKUs to Supabase.`
);
