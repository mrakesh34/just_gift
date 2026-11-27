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

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_casio_a2262', 'casio-enticer-green-dial-silver-steel-watch-a2262', 'Casio Enticer Analog Green Dial Silver Stainless Steel Watch - MTP-1302PD-3AVEF (A2262)', 'single_product', 'Watches', 'Dress Analog Watch', 479900, null, true, true, '2026-11-28T02:40:00Z')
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
values ('CASIO-MTP1302PD3AVEF', 'prod_watch_casio_a2262', 'Green Dial / Silver Stainless Steel', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_casio_a1177', 'casio-enticer-white-dial-brown-leather-watch-a1177', 'Casio Enticer Analog White Dial Brown Leather Watch - MTP-V300L-7AUDF (A1177)', 'single_product', 'Watches', 'Multifunction Wristwatch', 459900, null, true, false, '2026-11-28T02:41:00Z')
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
values ('CASIO-MTPV300L7AUDF', 'prod_watch_casio_a1177', 'White Dial / Brown Leather Strap', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_casio_a832', 'casio-enticer-black-dial-silver-steel-watch-a832', 'Casio Enticer Multifunction Black Dial Silver Steel Watch - MTP-1374D-1AVDF (A832)', 'single_product', 'Watches', 'Multifunction Wristwatch', 719900, null, true, true, '2026-11-28T02:42:00Z')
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
values ('CASIO-MTP1374D1AVDF', 'prod_watch_casio_a832', 'Black Dial / Silver Stainless Steel', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_casio_d131', 'casio-vintage-digital-black-dial-silver-watch-d131', 'Casio Vintage Unisex Digital Black Dial Silver Stainless Steel Watch - A168WA-1WDF (D131)', 'single_product', 'Watches', 'Vintage Digital Watch', 329900, null, true, true, '2026-11-28T02:43:00Z')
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
values ('CASIO-A168WA1WDF', 'prod_watch_casio_d131', 'Retro Black Dial / Silver Steel Band', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_casio_d099', 'casio-youth-digital-world-time-silver-watch-d099', 'Casio Youth Digital World Time Black Dial Silver Steel Watch - AE-1200WHD-1AVDF (D099)', 'single_product', 'Watches', 'Digital Multi-Time Watch', 479900, null, true, true, '2026-11-28T02:44:00Z')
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
values ('CASIO-AE1200WHD1AVDF', 'prod_watch_casio_d099', 'Black World Time Dial / Silver Band', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_casio_a2374', 'casio-enticer-green-dial-gold-steel-watch-a2374', 'Casio Enticer Analog Green Dial Gold Stainless Steel Watch - MTP-1302PGC-3AVEF (A2374)', 'single_product', 'Watches', 'Dress Analog Watch', 719900, null, true, false, '2026-11-28T02:45:00Z')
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
values ('CASIO-MTP1302PGC3AVEF', 'prod_watch_casio_a2374', 'Green Dial / Gold Stainless Steel', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_casio_a1369', 'casio-enticer-black-dial-gold-leather-watch-a1369', 'Casio Enticer Analog Black Dial Gold Case Leather Watch - MTP-VD01GL-1EVUDF (A1369)', 'single_product', 'Watches', 'Dress Analog Watch', 359900, null, true, false, '2026-11-28T02:46:00Z')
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
values ('CASIO-MTPVD01GL1EVUDF', 'prod_watch_casio_a1369', 'Black Dial / Gold Case & Black Leather', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_casio_a1176', 'casio-enticer-black-dial-black-leather-watch-a1176', 'Casio Enticer Analog Black Dial Black Leather Watch - MTP-V300L-1AUDF (A1176)', 'single_product', 'Watches', 'Multifunction Wristwatch', 459900, null, true, false, '2026-11-28T02:47:00Z')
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
values ('CASIO-MTPV300L1AUDF', 'prod_watch_casio_a1176', 'Black Dial / Black Leather Strap', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_titan_2656wl01', 'titan-lagan-chic-brown-dial-beige-leather-watch-2656wl01', 'Titan Lagan Chic Quartz Analog with Day and Date Dark Brown Dial Beige Leather Strap Watch for Women - 2656WL01', 'single_product', 'Watches', 'Women''s Dress Analog Watch', 219900, null, true, true, '2026-11-28T02:55:00Z')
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
values ('TITAN-2656WL01', 'prod_watch_titan_2656wl01', 'Dark Brown Dial / Beige Leather Strap', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_titan_nt2608qm02', 'titan-raga-delight-brown-dial-metal-watch-nt2608qm02', 'Titan Raga Delight Quartz Analog Brown Dial Brown Metal Strap Watch for Women - NT2608QM02', 'single_product', 'Watches', 'Women''s Jewelry Watch', 839900, null, true, true, '2026-11-28T02:56:00Z')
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
values ('TITAN-NT2608QM02', 'prod_watch_titan_nt2608qm02', 'Brown Dial / Brown Metallic Brass Strap', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_fc_fcnd52gm', 'french-connection-liora-champagne-gold-women-watch-fcnd52gm', 'French Connection Liora Champagne Sunray Dial Gold Strap Minimalist Watch for Women - FCND52GM', 'single_product', 'Watches', 'Women''s Minimalist Watch', 229900, null, true, false, '2026-11-28T02:57:00Z')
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
values ('FC-FCND52GM', 'prod_watch_fc_fcnd52gm', 'Champagne Sunray Dial / Gold Bracelet', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_titan_ns2606wm09', 'titan-raga-grace-mother-of-pearl-rose-gold-watch-ns2606wm09', 'Titan Raga Women''s Grace Mother of Pearl Dial & Ornate Rose Gold Bracelet Watch - NS2606WM09', 'single_product', 'Watches', 'Women''s Jewelry Watch', 839900, null, true, true, '2026-11-28T02:58:00Z')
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
values ('TITAN-NS2606WM09', 'prod_watch_titan_ns2606wm09', 'Mother of Pearl Dial / Rose Gold Bracelet', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_bag_lavie_manhattan', 'lavie-signature-manhattan-satchel-handbag-women', 'Lavie Signature Women''s Manhattan Satchel Handbag for Work & Gifting', 'single_product', 'Bags and Backpacks', 'Women''s Structured Satchel', 279900, null, true, false, '2026-11-28T03:00:00Z')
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
values ('LAVIE-MANHATTAN-01', 'prod_bag_lavie_manhattan', 'Monogram Edition', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_bag_eume_briefcase_15', 'eume-briefcase-laptop-bag-volcanic-black', 'EUME Briefcase 15.6 Inch Padded Office Laptop Bag - Volcanic Black', 'single_product', 'Bags and Backpacks', 'Executive Laptop Briefcase', 479900, null, true, true, '2026-11-28T03:01:00Z')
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
values ('EUME-BRIEF-VBLK', 'prod_bag_eume_briefcase_15', 'Volcanic Black / 15.6" Briefcase', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_bag_eume_executive_13l', 'eume-executive-13l-laptop-messenger-bag-charcoal', 'EUME Executive 13L Padded Laptop Office Bag - Charcoal Black', 'single_product', 'Bags and Backpacks', 'Executive Laptop Briefcase', 409900, null, true, false, '2026-11-28T03:02:00Z')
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
values ('EUME-EXEC-13L-BLK', 'prod_bag_eume_executive_13l', 'Charcoal Black / 13L Executive', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_bag_lavie_winslet_quad', 'lavie-signature-winslet-quad-quilted-satchel-women', 'Lavie Signature Women''s Winslet Quad Quilted Satchel Bag', 'single_product', 'Bags and Backpacks', 'Women''s Quilted Satchel', 269900, null, true, false, '2026-11-28T03:03:00Z')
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
values ('LAVIE-WINSLET-QUAD', 'prod_bag_lavie_winslet_quad', 'Quilted Edition / Satchel', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_bag_hyatt_leather_16l', 'hyatt-genuine-leather-16l-executive-office-bag', 'HYATT Genuine Leather 16L Executive Office Briefcase Bag - Brown', 'single_product', 'Bags and Backpacks', 'Genuine Leather Briefcase', 659900, null, true, true, '2026-11-28T03:04:00Z')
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
values ('HYATT-KONAFLAP-BRN', 'prod_bag_hyatt_leather_16l', 'Classic Brown Genuine Leather / 16L', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_bag_lavie_luxe_wella', 'lavie-luxe-wella-14-inch-laptop-tote-women', 'Lavie Luxe Women''s Monogram Wella 3-Compartment 14-Inch Laptop Tote Bag', 'single_product', 'Bags and Backpacks', 'Women''s Laptop Tote', 509900, null, true, true, '2026-11-28T03:05:00Z')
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
values ('LAVIE-WELLA-TOTE', 'prod_bag_lavie_luxe_wella', 'Monogram Wella / 14" Laptop Tote', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_bag_gear_classic4_31l', 'gear-classic-4-31l-faux-leather-laptop-backpack', 'Gear Classic 4 31L Faux Leather Water-Resistant Anti-Theft Laptop Backpack', 'single_product', 'Bags and Backpacks', 'Laptop Backpack', 169900, null, true, false, '2026-11-28T03:06:00Z')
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
values ('GEAR-CLASSIC4-31L', 'prod_bag_gear_classic4_31l', 'Black & Brown / 31L Backpack', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_bag_rionto_elite_tan', 'rionto-elite-vegan-leather-laptop-office-bag-tan', 'RIONTO Elite Vegan Leather Expandable 15.6-Inch Office Laptop Bag - Tan', 'single_product', 'Bags and Backpacks', 'Messenger & Office Bag', 189900, null, true, false, '2026-11-28T03:07:00Z')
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
values ('RIONTO-ELITE-TAN', 'prod_bag_rionto_elite_tan', 'Classic Tan / 15.6" Expandable', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_bag_hammonds_black_napa', 'hammonds-flycatcher-genuine-leather-office-bag-black', 'HAMMONDS FLYCATCHER Genuine Leather 15.6-Inch Office Laptop Bag - Black Napa', 'single_product', 'Bags and Backpacks', 'Genuine Leather Briefcase', 669900, null, true, true, '2026-11-28T03:08:00Z')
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
values ('HF-LEATHER-BLK-NAPA', 'prod_bag_hammonds_black_napa', 'Black Napa Genuine Leather', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_bag_hammonds_brown', 'hammonds-flycatcher-genuine-leather-office-bag-brown', 'HAMMONDS FLYCATCHER Genuine Leather 15.6-Inch Office Laptop Bag - Brown', 'single_product', 'Bags and Backpacks', 'Genuine Leather Briefcase', 449900, null, true, false, '2026-11-28T03:09:00Z')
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
values ('HF-LEATHER-BRN', 'prod_bag_hammonds_brown', 'Classic Brown Genuine Leather', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_wallet_scarters_trifold_blue', 'scarters-slim-vertical-trifold-rfid-wallet-deep-blue', 'Scarters Slim Vertical Trifold RFID Wallet with 9 Card Slots - Deep Blue', 'single_product', 'Leather Wallets', 'RFID Vertical Trifold Wallet', 299900, null, true, true, '2026-11-28T03:10:00Z')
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
values ('SCARTERS-TRIFOLD-DBL', 'prod_wallet_scarters_trifold_blue', 'Deep Blue / 9 Card Slots', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_wallet_tommy_burges_coin', 'tommy-hilfiger-burges-leather-coin-wallet-navy-burgundy', 'Tommy Hilfiger Burges Genuine Leather Global Coin Wallet - Navy & Burgundy', 'single_product', 'Leather Wallets', 'Bifold Coin Wallet', 179900, null, true, true, '2026-11-28T03:11:00Z')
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
values ('TOMMY-BURGES-COIN', 'prod_wallet_tommy_burges_coin', 'Navy, Burgundy & White / Coin Bifold', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_wallet_urban_oliver_black', 'urban-forest-oliver-aniline-black-leather-wallet', 'URBAN FOREST Oliver Aniline Black Leather RFID Wallet for Men', 'single_product', 'Leather Wallets', 'RFID Leather Bifold', 59900, null, true, false, '2026-11-28T03:12:00Z')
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
values ('UF-OLIVER-BLK', 'prod_wallet_urban_oliver_black', 'Aniline Black Leather', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_wallet_urban_seattle_green', 'urban-forest-seattle-green-sand-leather-wallet', 'URBAN FOREST Seattle Green & Sand Genuine Leather Wallet for Men', 'single_product', 'Leather Wallets', 'Casual Leather Bifold', 59900, null, true, false, '2026-11-28T03:13:00Z')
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
values ('UF-SEATTLE-GRN', 'prod_wallet_urban_seattle_green', 'Green & Sand Genuine Leather', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_travel_spigen_passport_green', 'spigen-rfid-blocking-passport-travel-wallet-military-green', 'Spigen Vegan Leather RFID Passport Holder & Travel Wallet - Military Green', 'single_product', 'Travel Accessories', 'Passport & Boarding Organizer', 259900, null, true, true, '2026-11-28T03:14:00Z')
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
values ('SPIGEN-PASS-MGRN', 'prod_travel_spigen_passport_green', 'Military Green / RFID Travel Folio', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_desk_dailyobjects_turf_mat_tan', 'dailyobjects-large-vegan-leather-desk-mat-tan', 'DailyObjects Large Reversible Vegan Leather Desk Mat 85x45cm - Tan', 'single_product', 'Desk Essentials', 'Reversible Desk Mat', 109900, null, true, false, '2026-11-28T03:15:00Z')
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
values ('DO-TURF-MAT-TAN', 'prod_desk_dailyobjects_turf_mat_tan', 'Tan / 85 × 45 cm Large Mat', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_desk_vcube_5comp_tan', 'vcube-designs-vegan-leather-5-compartment-desk-organizer-tan', 'V-CUBE DESIGNS Vegan Leather 5-Compartment Desk Organizer - Tan', 'single_product', 'Desk Essentials', 'Workspace Caddy & Pen Stand', 269900, null, true, false, '2026-11-28T03:16:00Z')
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
values ('VCUBE-ORG5-TAN', 'prod_desk_vcube_5comp_tan', 'Tan Vegan Leather / 5 Compartments', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_kit_vcube_executive_set6', 'vcube-designs-executive-vegan-leather-desk-set-of-6-tan', 'V-CUBE DESIGNS Executive Vegan Leather Desk Gift Set of 6 - Tan', 'gift_kit', 'Executive Gift Sets', '6-Piece Executive Desk Suite', 599900, null, true, true, '2026-11-28T03:17:00Z')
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
values ('VCUBE-EXEC-SET6-TAN', 'prod_kit_vcube_executive_set6', 'Complete Set of 6 / Warm Tan', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_office_dailyobjects_bar_slate', 'dailyobjects-bar-modular-aluminium-desk-organizer-slate', 'DailyObjects Bar Modular Aluminium Desk Organizer Set - Slate', 'single_product', 'Premium Office Accessories', 'Modular Metal Desk Organizer', 479900, null, true, true, '2026-11-28T03:18:00Z')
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
values ('DO-BAR-ORG-SLATE', 'prod_office_dailyobjects_bar_slate', 'Slate Aluminium / 4-Piece Bar', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_stat_sheaffer_300_9314_set', 'sheaffer-300-9314-ballpoint-pen-card-holder-set', 'Sheaffer Gift 300 Glossy Black Ballpoint Pen & Card Holder Set - 9314', 'gift_kit', 'Stationery', 'Executive Pen Gift Sets', 309900, null, true, true, '2026-11-28T03:43:00Z')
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
values ('SHEAFFER-9314-SET', 'prod_stat_sheaffer_300_9314_set', 'Glossy Black & Chrome / Pen + Card Case', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_stat_sheaffer_9306_set', 'sheaffer-9306-contemporary-silver-pen-card-holder-set', 'Sheaffer 9306 Brushed Silver Ballpoint Pen & Card Holder Set', 'gift_kit', 'Stationery', 'Executive Pen Gift Sets', 249900, null, true, false, '2026-11-28T03:43:30Z')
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
values ('SHEAFFER-9306-SET', 'prod_stat_sheaffer_9306_set', 'Contemporary Silver / Pen + Card Holder', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_stat_sheaffer_100_9317_set', 'sheaffer-100-9317-ballpoint-pen-card-holder-set', 'Sheaffer 100 Glossy Black Ballpoint Pen & Card Holder Set - 9317', 'gift_kit', 'Stationery', 'Executive Pen Gift Sets', 229900, null, true, false, '2026-11-28T03:44:00Z')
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
values ('SHEAFFER-9317-SET', 'prod_stat_sheaffer_100_9317_set', 'Glossy Black & Chrome / 20-Card Holder Set', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_stat_sheaffer_300_9312_set', 'sheaffer-300-9312-glossy-black-chrome-pen-card-holder-set', 'Sheaffer Gift 300 Full Glossy Black Pen & Card Holder Set - 9312', 'gift_kit', 'Stationery', 'Executive Pen Gift Sets', 369900, null, true, true, '2026-11-28T03:44:30Z')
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
values ('SHEAFFER-9312-SET', 'prod_stat_sheaffer_300_9312_set', 'Full Glossy Black & Chrome / 9312 Box', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_stat_reduck_nk002_pen', 'reduck-vintage-burgundy-gold-ballpoint-pen-gift-box', 'REDUCK Classic Burgundy & Gold Metal Ballpoint Pen Gift Box', 'single_product', 'Stationery', 'Signature Metal Pens', 39900, null, true, false, '2026-11-28T03:45:00Z')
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
values ('REDUCK-NK002-PEN', 'prod_stat_reduck_nk002_pen', 'Burgundy & Gold / +2 Extra Refills', 15, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_stat_sheaffer_100_9338_pen', 'sheaffer-gift-100-9338-glossy-black-chrome-ballpoint-pen', 'Sheaffer Gift 100 Glossy Black Ballpoint Pen Chrome Trim - 9338', 'single_product', 'Stationery', 'Signature Metal Pens', 289900, null, true, true, '2026-11-28T03:45:30Z')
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
values ('SHEAFFER-9338-PEN', 'prod_stat_sheaffer_100_9338_pen', 'Glossy Black & Chrome / 9338 Gift Box', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;
