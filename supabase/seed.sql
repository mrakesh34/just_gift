-- ============================================================================
-- The Gifting Edit — Illustrative Sample Catalogue Seed Data
-- Generated from lib/catalogue/products.ts
-- NOTE: Sample catalogue SKUs & stock values; verify and replace before live sales.
-- ============================================================================

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_kit_founders_desk', 'the-founders-desk-ensemble', 'The Founder''s Desk Ensemble', 'gift_kit', 'Executive Gift Sets', 'Curated Desk Gift Box', 649000, null, true, true, '2026-10-01T09:00:00Z')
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
values ('TGE-KIT-01-OLV', 'prod_kit_founders_desk', 'Forest Olive Box / Espresso Leather', 14, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-KIT-01-CHR', 'prod_kit_founders_desk', 'Charcoal Box / Chestnut Leather', 9, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_kit_boardroom_welcome', 'the-boardroom-welcome-kit', 'The Boardroom Welcome Kit', 'gift_kit', 'Executive Gift Sets', 'Executive Onboarding Set', 489000, null, true, true, '2026-10-04T09:00:00Z')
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
values ('TGE-KIT-02-OLV', 'prod_kit_boardroom_welcome', 'Moss Olive Edition', 18, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-KIT-02-SLV', 'prod_kit_boardroom_welcome', 'Warm Slate Edition', 12, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_kit_meridian_travel', 'the-meridian-travel-gift-box', 'The Meridian Travel Gift Box', 'gift_kit', 'Executive Gift Sets', 'Luxury Travel Gift Set', 799000, null, true, true, '2026-10-08T09:00:00Z')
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
values ('TGE-KIT-03-TAN', 'prod_kit_meridian_travel', 'Cognac Tan', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-KIT-03-BLK', 'prod_kit_meridian_travel', 'Obsidian Black', 8, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_kit_minimalist_monograph', 'the-minimalist-monograph-set', 'The Minimalist Monograph Set', 'gift_kit', 'Executive Gift Sets', 'Stationery Gift Box', 349000, 399000, true, false, '2026-10-12T09:00:00Z')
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
values ('TGE-KIT-04-IVR', 'prod_kit_minimalist_monograph', 'Warm Linen & Olive', 22, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_chronograph_40', 'chronograph-heritage-40mm', 'Chronograph Heritage 40mm', 'single_product', 'Watches', 'Chronograph Wristwatch', 1299000, null, true, true, '2026-10-14T09:00:00Z')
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
values ('TGE-WCH-01-OLV', 'prod_watch_chronograph_40', 'Moss Olive Dial / Espresso Strap', 7, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-WCH-01-IVR', 'prod_watch_chronograph_40', 'Warm Ivory Dial / Saddle Strap', 5, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_sovereign_38', 'sovereign-dress-automatic-38mm', 'Sovereign Dress Edition 38mm', 'single_product', 'Watches', 'Dress Watch', 1850000, null, true, true, '2026-10-16T09:00:00Z')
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
values ('TGE-WCH-02-BLK', 'prod_watch_sovereign_38', 'Champagne Dial / Black Strap', 4, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-WCH-02-TAN', 'prod_watch_sovereign_38', 'Slate Dial / Cognac Strap', 6, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_watch_field_gmt_39', 'field-atelier-gmt-39mm', 'Field Atelier GMT 39mm', 'single_product', 'Watches', 'Travel GMT Watch', 1420000, 1580000, true, false, '2026-10-18T09:00:00Z')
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
values ('TGE-WCH-03-FOR', 'prod_watch_field_gmt_39', 'Deep Forest Dial', 8, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-WCH-03-CHR', 'prod_watch_field_gmt_39', 'Matte Charcoal Dial', 6, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_bag_brigadier_briefcase', 'brigadier-16-leather-briefcase', 'Brigadier 16" Leather Briefcase', 'single_product', 'Bags and Backpacks', 'Executive Briefcase', 980000, null, true, true, '2026-10-19T09:00:00Z')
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
values ('TGE-BAG-01-TAN', 'prod_bag_brigadier_briefcase', 'Cognac Tan', 8, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-BAG-01-BLK', 'prod_bag_brigadier_briefcase', 'Obsidian Black', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-BAG-01-ESP', 'prod_bag_brigadier_briefcase', 'Dark Espresso', 5, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_bag_commuter_backpack', 'commuter-structured-laptop-backpack', 'Commuter Structured Laptop Backpack', 'single_product', 'Bags and Backpacks', 'Work Backpack', 745000, null, true, false, '2026-10-21T09:00:00Z')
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
values ('TGE-BAG-02-OLV', 'prod_bag_commuter_backpack', 'Forest Olive / Saddle Trim', 11, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-BAG-02-CHR', 'prod_bag_commuter_backpack', 'Charcoal / Black Trim', 9, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_bag_weekender_duffel', 'weekender-cabin-duffel-38l', 'Weekender Cabin Duffel 38L', 'single_product', 'Bags and Backpacks', 'Travel Duffel', 1190000, null, true, true, '2026-10-23T09:00:00Z')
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
values ('TGE-BAG-03-BRN', 'prod_bag_weekender_duffel', 'Saddle Brown', 6, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-BAG-03-BLK', 'prod_bag_weekender_duffel', 'Obsidian Black', 4, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_wallet_atelier_bifold', 'atelier-rfid-slim-bifold', 'Atelier RFID Slim Bifold', 'single_product', 'Leather Wallets', 'Slim Bifold Wallet', 249000, null, true, false, '2026-10-25T09:00:00Z')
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
values ('TGE-WAL-01-CHS', 'prod_wallet_atelier_bifold', 'Chestnut', 16, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-WAL-01-CHR', 'prod_wallet_atelier_bifold', 'Charcoal Black', 14, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-WAL-01-FOR', 'prod_wallet_atelier_bifold', 'Forest Green', 9, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_wallet_zip_organizer', 'zip-around-executive-card-wallet', 'Zip-Around Executive Card & Document Wallet', 'single_product', 'Leather Wallets', 'Zip Organizer Wallet', 329000, 369000, true, false, '2026-10-27T09:00:00Z')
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
values ('TGE-WAL-02-COG', 'prod_wallet_zip_organizer', 'Warm Cognac', 11, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-WAL-02-BLK', 'prod_wallet_zip_organizer', 'Obsidian Black', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_office_valet_tray', 'brushed-brass-walnut-valet-tray', 'Brushed Brass & Walnut Valet Tray', 'single_product', 'Premium Office Accessories', 'Desk Valet Tray', 279000, null, true, true, '2026-10-29T09:00:00Z')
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
values ('TGE-OFF-01-WAL', 'prod_office_valet_tray', 'Dark Walnut / Brushed Brass', 15, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_office_padfolio_a4', 'structured-leather-padfolio-a4', 'Structured Leather Padfolio A4', 'single_product', 'Premium Office Accessories', 'Conference Folio', 419000, null, true, false, '2026-11-01T09:00:00Z')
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
values ('TGE-OFF-02-TAN', 'prod_office_padfolio_a4', 'Saddle Tan', 9, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-OFF-02-BLK', 'prod_office_padfolio_a4', 'Midnight Black', 11, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_desk_brass_pen_stand', 'architectural-brass-pen-stand-block', 'Architectural Brass Pen Stand & Paperweight Block', 'single_product', 'Desk Essentials', 'Desk Hardware', 295000, null, true, false, '2026-11-02T09:00:00Z')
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
values ('TGE-DSK-01-BRS', 'prod_desk_brass_pen_stand', 'Satin Brushed Brass', 12, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_desk_merino_mat', 'merino-felt-leather-desk-mat', 'Merino Felt & Full-Grain Desk Mat (90×40cm)', 'single_product', 'Desk Essentials', 'Desk Mat', 315000, null, true, false, '2026-11-04T09:00:00Z')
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
values ('TGE-DSK-02-CHR', 'prod_desk_merino_mat', 'Charcoal Heather / Espresso Trim', 17, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-DSK-02-OLV', 'prod_desk_merino_mat', 'Moss Olive / Tan Trim', 10, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_stat_brass_pen', 'machined-brass-rollerball-pen', 'Machined Brass Rollerball Pen', 'single_product', 'Stationery', 'Fine Writing Instrument', 219000, null, true, true, '2026-11-05T09:00:00Z')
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
values ('TGE-STN-01-BRS', 'prod_stat_brass_pen', 'Raw Satin Brass', 24, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-STN-01-OLV', 'prod_stat_brass_pen', 'Matte Olive Lacquer / Brass Trim', 16, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_stat_journal_set', 'archival-ivory-leather-journal-set', 'Archival Ivory 120gsm Leather Journal Set', 'single_product', 'Stationery', 'Leather Journal', 189000, null, true, false, '2026-11-06T09:00:00Z')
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
values ('TGE-STN-02-OLV', 'prod_stat_journal_set', 'Forest Olive Cover', 20, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-STN-02-ESP', 'prod_stat_journal_set', 'Espresso Brown Cover', 18, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_travel_tech_dopp', 'full-grain-tech-cable-dopp-kit', 'Full-Grain Tech & Cable Dopp Kit', 'single_product', 'Travel Accessories', 'Tech Organizer', 345000, null, true, false, '2026-11-08T09:00:00Z')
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
values ('TGE-TRV-01-TAN', 'prod_travel_tech_dopp', 'Warm Tan', 13, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-TRV-01-BLK', 'prod_travel_tech_dopp', 'Obsidian Black', 15, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_travel_passport_duo', 'monogram-passport-luggage-tag-duo', 'Heritage Passport & Luggage Tag Duo', 'single_product', 'Travel Accessories', 'Passport Cover Set', 225000, null, true, false, '2026-11-09T09:00:00Z')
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
values ('TGE-TRV-02-COG', 'prod_travel_passport_duo', 'Cognac & Brass', 19, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-TRV-02-OLV', 'prod_travel_passport_duo', 'Olive & Brass', 11, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_personal_watch_roll', 'cedar-brass-travel-watch-roll', 'Structured 3-Slot Leather Watch Roll', 'single_product', 'Personal Accessories', 'Watch Storage', 449000, null, true, true, '2026-11-11T09:00:00Z')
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
values ('TGE-PRS-01-ESP', 'prod_personal_watch_roll', 'Espresso / Cream Suede', 8, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-PRS-01-OLV', 'prod_personal_watch_roll', 'Forest Olive / Warm Sand Suede', 7, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_personal_cufflink_box', 'satin-brushed-cufflink-collar-stay-box', 'Brushed Steel Cufflinks & Collar Stay Box', 'single_product', 'Personal Accessories', 'Sartorial Hardware', 265000, null, true, false, '2026-11-13T09:00:00Z')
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
values ('TGE-PRS-02-STL', 'prod_personal_cufflink_box', 'Brushed Steel / Walnut Case', 14, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_corp_onboarding_suite', 'executive-onboarding-suite-corporate', 'Executive Onboarding Suite (Corporate Edition)', 'gift_kit', 'Corporate Gifts', 'Employee Welcome Hamper', 549000, null, true, true, '2026-11-15T09:00:00Z')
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
values ('TGE-CRP-01-OLV', 'prod_corp_onboarding_suite', 'Olive & Charcoal Edition', 30, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-CRP-01-TAN', 'prod_corp_onboarding_suite', 'Sand & Cognac Edition', 20, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_corp_leadership_hamper', 'milestone-leadership-appreciation-hamper', 'Milestone & Leadership Appreciation Hamper', 'gift_kit', 'Corporate Gifts', 'Leadership & Client Hamper', 890000, null, true, true, '2026-11-18T09:00:00Z')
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
values ('TGE-CRP-02-OLV', 'prod_corp_leadership_hamper', 'Forest Olive Box / Espresso Accents', 12, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_stat_leather_desk_pad_clip', 'brass-folio-clipboard-note-dock', 'Walnut & Brass Note Dock with Card Tray', 'single_product', 'Desk Essentials', 'Desk Organization', 195000, null, true, false, '2026-11-20T09:00:00Z')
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
values ('TGE-DSK-03-WAL', 'prod_stat_leather_desk_pad_clip', 'Dark Walnut & Brass', 18, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_personal_silk_pocket_square', 'woven-mulberry-silk-pocket-square-set', 'Geometric Hand-Rolled Silk Pocket Square', 'single_product', 'Personal Accessories', 'Sartorial Silk', 169000, null, true, false, '2026-11-22T09:00:00Z')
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
values ('TGE-PRS-03-OLV', 'prod_personal_silk_pocket_square', 'Forest Olive & Ivory', 14, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_office_leather_tray_mat', 'full-grain-leather-mouse-pad-wrist', 'Full-Grain Leather Precision Mouse Pad', 'single_product', 'Premium Office Accessories', 'Mouse Pad', 149000, null, true, false, '2026-11-24T09:00:00Z')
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
values ('TGE-OFF-03-TAN', 'prod_office_leather_tray_mat', 'Cognac Tan', 21, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-OFF-03-OLV', 'prod_office_leather_tray_mat', 'Deep Olive', 14, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.products (id, slug, name, product_type, category, subcategory, price_paise, compare_at_price_paise, published, featured, created_at)
values ('prod_bag_structured_tote', 'atelier-structured-work-tote', 'Atelier Structured Leather Work Tote', 'single_product', 'Bags and Backpacks', 'Structured Work Tote', 895000, null, true, true, '2026-11-25T09:00:00Z')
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
values ('TGE-BAG-04-ESP', 'prod_bag_structured_tote', 'Rich Espresso', 9, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;

insert into public.product_inventory (sku, product_id, variant_label, stock_quantity, reserved_quantity, units_sold)
values ('TGE-BAG-04-TAU', 'prod_bag_structured_tote', 'Warm Taupe', 7, 0, 0)
on conflict (sku) do update set
  product_id = excluded.product_id,
  variant_label = excluded.variant_label;
