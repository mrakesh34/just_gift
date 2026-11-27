-- ============================================================================
-- The Gifting Edit — Illustrative Sample Catalogue Seed Data
-- Generated from lib/catalogue/products.ts
-- NOTE: Sample catalogue SKUs & stock values; verify and replace before live sales.
-- ============================================================================

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_titan_nt1802nl02', 'titan-workwear-hunter-green-dial-watch-nt1802nl02', 'Titan Workwear Quartz Analog Hunter Green Dial Olive Green Leather Strap Watch for Men - NT1802NL02', 'single_product', 'Watches', 'Workwear Analog Watch', 359900, null, true, true, '2026-11-27T16:00:00Z')
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  product_type = excluded.product_type,
  category = excluded.category,
  subcategory = excluded.subcategory,
  price_paise = excluded.price_paise,
  compare_at_price_paise = excluded.compare_at_price_paise,
  published = excluded.published,
  featured = excluded.featured,
  updated_at = now();

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TITAN-NT1802NL02', 'prod_watch_titan_nt1802nl02', 'Hunter Green Dial / Olive Green Strap', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_titan_nt1805nm02', 'titan-workwear-multifunction-black-watch-nt1805nm02', 'Titan Workwear Quartz Multifunction Black Dial Black Metal Strap Watch for Men - NT1805NM02', 'single_product', 'Watches', 'Multifunction Wristwatch', 669900, null, true, true, '2026-11-27T16:05:00Z')
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  product_type = excluded.product_type,
  category = excluded.category,
  subcategory = excluded.subcategory,
  price_paise = excluded.price_paise,
  compare_at_price_paise = excluded.compare_at_price_paise,
  published = excluded.published,
  featured = excluded.featured,
  updated_at = now();

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TITAN-NT1805NM02', 'prod_watch_titan_nt1805nm02', 'Black Dial / Black Metal Bracelet', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_titan_nt1825km01', 'titan-karishma-blue-dial-two-tone-watch-nt1825km01', 'Titan Karishma Quartz Analog With Date Blue Dial Two Toned Silver & Rose Gold Stainless Steel Strap Watch for Men - NT1825KM01', 'single_product', 'Watches', 'Dress Analog Watch', 419900, null, true, true, '2026-11-27T16:10:00Z')
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  product_type = excluded.product_type,
  category = excluded.category,
  subcategory = excluded.subcategory,
  price_paise = excluded.price_paise,
  compare_at_price_paise = excluded.compare_at_price_paise,
  published = excluded.published,
  featured = excluded.featured,
  updated_at = now();

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TITAN-NT1825KM01', 'prod_watch_titan_nt1825km01', 'Blue Dial / Silver & Rose Gold Steel', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_tommy_th1710590', 'tommy-hilfiger-multifunction-black-steel-watch-th1710590', 'Tommy Hilfiger Quartz Multifunction Black Stainless Steel Strap for Men - TH1710590', 'single_product', 'Watches', 'Multifunction Wristwatch', 1869900, null, true, true, '2026-11-27T22:00:00Z')
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  product_type = excluded.product_type,
  category = excluded.category,
  subcategory = excluded.subcategory,
  price_paise = excluded.price_paise,
  compare_at_price_paise = excluded.compare_at_price_paise,
  published = excluded.published,
  featured = excluded.featured,
  updated_at = now();

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TOMMY-TH1710590', 'prod_watch_tommy_th1710590', 'Black Dial / Black Stainless Steel', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_tommy_neth1710477', 'tommy-hilfiger-henry-black-dial-steel-watch-neth1710477', 'Tommy Hilfiger Henry Qtz Multifunction Black Round Dial Stainless Steel Push-Button Deployment Clasp Men''s Watch - NETH1710477', 'single_product', 'Watches', 'Skeleton & Open-Heart Watch', 1439900, null, true, false, '2026-11-27T22:01:00Z')
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  product_type = excluded.product_type,
  category = excluded.category,
  subcategory = excluded.subcategory,
  price_paise = excluded.price_paise,
  compare_at_price_paise = excluded.compare_at_price_paise,
  published = excluded.published,
  featured = excluded.featured,
  updated_at = now();

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TOMMY-NETH1710477', 'prod_watch_tommy_neth1710477', 'Black Open-Heart Dial / Metallic Steel', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_tommy_b0f1mvj9sp', 'tommy-hilfiger-skeletal-dial-brown-leather-watch-b0f1mvj9sp', 'Tommy Hilfiger Men''s Leather Watch with Skeletal Dial', 'single_product', 'Watches', 'Skeleton Leather Watch', 1449900, null, true, false, '2026-11-27T22:02:00Z')
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  product_type = excluded.product_type,
  category = excluded.category,
  subcategory = excluded.subcategory,
  price_paise = excluded.price_paise,
  compare_at_price_paise = excluded.compare_at_price_paise,
  published = excluded.published,
  featured = excluded.featured,
  updated_at = now();

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TOMMY-B0F1MVJ9SP', 'prod_watch_tommy_b0f1mvj9sp', 'Blue Skeletal Dial / Brown Leather Strap', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_tommy_th1710721', 'tommy-hilfiger-hudson-blue-dial-leather-watch-th1710721', 'Tommy Hilfiger Hudson Japanese Quartz Analog with Blue Dial Blue Leather Strap Watch for Men - TH1710721', 'single_product', 'Watches', 'Dress Analog Watch', 1919900, null, true, false, '2026-11-27T22:03:00Z')
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  product_type = excluded.product_type,
  category = excluded.category,
  subcategory = excluded.subcategory,
  price_paise = excluded.price_paise,
  compare_at_price_paise = excluded.compare_at_price_paise,
  published = excluded.published,
  featured = excluded.featured,
  updated_at = now();

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TOMMY-TH1710721', 'prod_watch_tommy_th1710721', 'Blue Dial / Blue Leather Strap', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_tommy_neth1791560', 'tommy-hilfiger-blue-dial-steel-watch-neth1791560', 'Tommy Hilfiger Quartz Analog Blue Dial Stainless Steel Strap Watch for Men - NETH1791560', 'single_product', 'Watches', 'Minimalist Analog Watch', 1779900, null, true, false, '2026-11-27T22:04:00Z')
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  product_type = excluded.product_type,
  category = excluded.category,
  subcategory = excluded.subcategory,
  price_paise = excluded.price_paise,
  compare_at_price_paise = excluded.compare_at_price_paise,
  published = excluded.published,
  featured = excluded.featured,
  updated_at = now();

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TOMMY-NETH1791560', 'prod_watch_tommy_neth1791560', 'Blue Dial / Blue Strap', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_tommy_th1792261', 'tommy-hilfiger-bank-chrono-blue-silver-watch-th1792261', 'Tommy Hilfiger Bank Qtz Fashion Chrono Blue Round Dial Silver Stainless Steel Push-Button Deployment Clasp Men''s Watch - TH1792261', 'single_product', 'Watches', 'Chronograph Wristwatch', 1609900, null, true, false, '2026-11-27T22:05:00Z')
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  product_type = excluded.product_type,
  category = excluded.category,
  subcategory = excluded.subcategory,
  price_paise = excluded.price_paise,
  compare_at_price_paise = excluded.compare_at_price_paise,
  published = excluded.published,
  featured = excluded.featured,
  updated_at = now();

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TOMMY-TH1792261', 'prod_watch_tommy_th1792261', 'Blue Dial / Silver Stainless Steel', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_tommy_th1791718w', 'tommy-hilfiger-bank-blue-silver-analog-watch-th1791718w', 'Tommy Hilfiger Stainless Steel Bank Blue Dial Silver Strap Men''s Analog Watch - TH1791718W', 'single_product', 'Watches', 'Chronograph Wristwatch', 1589900, null, true, false, '2026-11-27T22:06:00Z')
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  product_type = excluded.product_type,
  category = excluded.category,
  subcategory = excluded.subcategory,
  price_paise = excluded.price_paise,
  compare_at_price_paise = excluded.compare_at_price_paise,
  published = excluded.published,
  featured = excluded.featured,
  updated_at = now();

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TOMMY-TH1791718W', 'prod_watch_tommy_th1791718w', 'Blue Dial / Silver Stainless Steel', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;
