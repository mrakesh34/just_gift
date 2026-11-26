import fs from "node:fs";
import path from "node:path";
import { SAMPLE_CATALOGUE } from "../lib/catalogue/products.ts";

function sqlEscape(str) {
  return `'${String(str).replace(/'/g, "''")}'`;
}

const lines = [
  "-- ============================================================================",
  "-- The Gifting Edit — Illustrative Sample Catalogue Seed Data",
  "-- Generated from lib/catalogue/products.ts",
  "-- NOTE: Sample catalogue SKUs & stock values; verify and replace before live sales.",
  "-- ============================================================================",
  "",
];

for (const product of SAMPLE_CATALOGUE) {
  lines.push(
    `insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)`,
    `values (${sqlEscape(product.id)}, ${sqlEscape(product.slug)}, ${sqlEscape(product.name)}, ${sqlEscape(product.productType)}, ${sqlEscape(product.category)}, ${sqlEscape(product.subcategory)}, ${product.pricePaise}, ${product.compareAtPricePaise ?? "null"}, ${product.published}, ${product.featured}, ${sqlEscape(product.createdAt)})`,
    `on conflict (id) do update set`,
    `  slug = excluded.slug,`,
    `  name = excluded.name,`,
    `  product_type = excluded.product_type,`,
    `  category = excluded.category,`,
    `  subcategory = excluded.subcategory,`,
    `  price_paise = excluded.price_paise,`,
    `  compare_at_price_paise = excluded.compare_at_price_paise,`,
    `  published = excluded.published,`,
    `  featured = excluded.featured,`,
    `  updated_at = now();`,
    ""
  );

  for (const variant of product.variants) {
    lines.push(
      `insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)`,
      `values (${sqlEscape(variant.sku)}, ${sqlEscape(product.id)}, ${sqlEscape(variant.label)}, ${variant.seedStock}, 0, 0)`,
      `on conflict (sku) do update set`,
      `  product_id = excluded.product_id,`,
      `  variant_label = excluded.variant_label;`,
      ""
    );
  }
}

const outPath = path.resolve(process.cwd(), "supabase", "seed.sql");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, lines.join("\n"), "utf8");
console.log(`Generated ${outPath} with ${SAMPLE_CATALOGUE.length} products.`);
