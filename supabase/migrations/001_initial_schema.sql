-- ============================================================================
-- The Gifting Edit — Initial PostgreSQL Schema & Atomic Inventory Functions
-- Target: Supabase PostgreSQL
-- Currency: Integer paise (100 paise = ₹1 INR)
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Catalogue Product Summary (authoritative price & publication status)
create table if not exists public.products (
  id text primary key,
  slug text not null unique,
  name text not null,
  product_type text not null check (product_type in ('single_product', 'gift_kit')),
  category text not null,
  subcategory text not null,
  price_paise integer not null check (price_paise > 0),
  compare_at_price_paise integer check (compare_at_price_paise is null or compare_at_price_paise > price_paise),
  published boolean not null default true,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. SKU-level Inventory & Reservation Counters
create table if not exists public.product_inventory (
  sku text primary key,
  product_id text not null references public.products(id) on delete cascade,
  variant_label text not null,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  reserved_quantity integer not null default 0 check (reserved_quantity >= 0),
  units_sold integer not null default 0 check (units_sold >= 0),
  updated_at timestamptz not null default now(),
  constraint reserved_cannot_exceed_stock check (reserved_quantity <= stock_quantity)
);

create index if not exists idx_product_inventory_product_id
  on public.product_inventory(product_id);

-- 3. Customer Orders (Guest Checkout; no unrestricted public access)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_ref text not null unique,
  idempotency_key text unique,
  access_token_hash text not null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address jsonb not null,
  billing_address jsonb not null,
  gift_message text,
  gift_wrap boolean not null default false,
  subtotal_paise integer not null check (subtotal_paise >= 0),
  shipping_paise integer not null check (shipping_paise >= 0),
  gift_wrap_paise integer not null default 0 check (gift_wrap_paise >= 0),
  tax_paise integer not null default 0 check (tax_paise >= 0),
  grand_total_paise integer not null check (grand_total_paise > 0),
  currency text not null default 'INR' check (currency = 'INR'),
  order_status text not null default 'pending_payment'
    check (order_status in ('pending_payment', 'confirmed', 'processing', 'dispatched', 'delivered', 'cancelled', 'refunded')),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'pending', 'paid', 'failed', 'cancelled', 'refunded')),
  preferred_gateway text not null check (preferred_gateway in ('cashfree', 'razorpay', 'cod')),
  confirmation_email_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_email on public.orders(lower(customer_email));
create index if not exists idx_orders_status on public.orders(order_status, payment_status);

-- 4. Order Line Items (Immutable price & title snapshots)
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null,
  product_slug text not null,
  product_name text not null,
  sku text not null,
  variant_label text not null,
  quantity integer not null check (quantity > 0),
  unit_price_paise integer not null check (unit_price_paise > 0),
  line_total_paise integer not null check (line_total_paise > 0),
  image_url text
);

create index if not exists idx_order_items_order_id on public.order_items(order_id);

-- 5. Inventory Reservations (Prevents overselling across concurrent checkouts)
create table if not exists public.inventory_reservations (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  sku text not null references public.product_inventory(sku),
  quantity integer not null check (quantity > 0),
  status text not null default 'active'
    check (status in ('active', 'confirmed', 'released', 'expired')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (order_id, sku)
);

create index if not exists idx_reservations_active_expiry
  on public.inventory_reservations(status, expires_at);

-- 6. Payment Transactions (Tracks Cashfree & Razorpay gateway attempts)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  provider text not null check (provider in ('cashfree', 'razorpay')),
  provider_order_id text not null,
  provider_payment_id text,
  payment_session_id text,
  status text not null default 'created'
    check (status in ('created', 'pending', 'captured', 'failed', 'cancelled', 'refunded')),
  amount_paise integer not null check (amount_paise > 0),
  currency text not null default 'INR' check (currency = 'INR'),
  idempotency_key text not null unique,
  raw_status text,
  failure_reason text,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, provider_order_id)
);

create index if not exists idx_payments_order_id on public.payments(order_id);

-- 7. Webhook Events (Idempotent deduplication & audit log without sensitive PII)
create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('cashfree', 'razorpay')),
  provider_event_id text not null,
  event_type text not null,
  provider_order_id text,
  processing_status text not null default 'received'
    check (processing_status in ('received', 'processed', 'ignored', 'failed')),
  error_message text,
  payload_summary jsonb not null default '{}'::jsonb,
  received_at timestamptz not null default now(),
  unique (provider, provider_event_id)
);

-- 8. Shipments & Dispatch Tracking (Manageable directly via Supabase Dashboard)
create table if not exists public.shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  carrier text,
  tracking_number text,
  tracking_url text,
  shipping_status text not null default 'awaiting_fulfilment'
    check (shipping_status in ('awaiting_fulfilment', 'packed', 'dispatched', 'in_transit', 'out_for_delivery', 'delivered')),
  dispatched_at timestamptz,
  notes text,
  updated_at timestamptz not null default now()
);

-- 9. Optional Newsletter & Concierge Inquiries (Low-cost Supabase persistence)
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  company_name text,
  inquiry_type text not null,
  estimated_quantity text,
  message text not null,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- Row Level Security (RLS)
-- Sensitive tables have RLS enabled with NO public policies.
-- Server routes use SUPABASE_SECRET_KEY (service role) to enforce business rules.
-- ============================================================================
alter table public.products enable row level security;
alter table public.product_inventory enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.inventory_reservations enable row level security;
alter table public.payments enable row level security;
alter table public.webhook_events enable row level security;
alter table public.shipments enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_inquiries enable row level security;

drop policy if exists "Public can read published products" on public.products;
create policy "Public can read published products"
  on public.products for select
  to anon, authenticated
  using (published = true);

drop policy if exists "Public can read published product inventory" on public.product_inventory;
create policy "Public can read published product inventory"
  on public.product_inventory for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.products p
      where p.id = product_inventory.product_id and p.published = true
    )
  );

-- ============================================================================
-- Atomic Stock & Order Functions
-- ============================================================================

create or replace function public.release_expired_reservations()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_released_count integer := 0;
begin
  with expired as (
    update public.inventory_reservations r
    set status = 'expired', updated_at = now()
    where r.status = 'active' and r.expires_at < now()
    returning r.sku, r.quantity
  ),
  agg as (
    select sku, sum(quantity)::integer as total_qty
    from expired
    group by sku
  )
  update public.product_inventory pi
  set reserved_quantity = greatest(0, pi.reserved_quantity - agg.total_qty),
      updated_at = now()
  from agg
  where pi.sku = agg.sku;

  get diagnostics v_released_count = row_count;
  return v_released_count;
end;
$$;

create or replace function public.create_order_with_reservations(
  p_order_ref text,
  p_idempotency_key text,
  p_access_token_hash text,
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_shipping_address jsonb,
  p_billing_address jsonb,
  p_gift_message text,
  p_gift_wrap boolean,
  p_subtotal_paise integer,
  p_shipping_paise integer,
  p_gift_wrap_paise integer,
  p_tax_paise integer,
  p_grand_total_paise integer,
  p_preferred_gateway text,
  p_reservation_ttl_minutes integer,
  p_items jsonb
)
returns table (
  order_id uuid,
  order_ref text,
  created_new boolean
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_existing_id uuid;
  v_existing_ref text;
  v_order_id uuid;
  v_item jsonb;
  v_sku text;
  v_qty integer;
  v_stock integer;
  v_reserved integer;
  v_expires_at timestamptz;
  v_is_cod boolean := (p_preferred_gateway = 'cod');
begin
  -- Reclaim expired reservations first so stock is accurate
  perform public.release_expired_reservations();

  -- Idempotency check
  if p_idempotency_key is not null then
    select o.id, o.order_ref into v_existing_id, v_existing_ref
    from public.orders o
    where o.idempotency_key = p_idempotency_key;

    if v_existing_id is not null then
      return query select v_existing_id, v_existing_ref, false;
      return;
    end if;
  end if;

  v_expires_at := now() + make_interval(mins => greatest(5, coalesce(p_reservation_ttl_minutes, 20)));

  -- Lock inventory rows deterministically by SKU order to avoid deadlocks
  for v_item in
    select value from jsonb_array_elements(p_items) order by value->>'sku'
  loop
    v_sku := v_item->>'sku';
    v_qty := (v_item->>'quantity')::integer;

    select pi.stock_quantity, pi.reserved_quantity
      into v_stock, v_reserved
    from public.product_inventory pi
    where pi.sku = v_sku
    for update;

    if not found then
      raise exception 'SKU_NOT_FOUND:%', v_sku;
    end if;

    if (v_stock - v_reserved) < v_qty then
      raise exception 'INSUFFICIENT_STOCK:%', v_sku;
    end if;
  end loop;

  insert into public.orders (
    order_ref,
    idempotency_key,
    access_token_hash,
    customer_name,
    customer_email,
    customer_phone,
    shipping_address,
    billing_address,
    gift_message,
    gift_wrap,
    subtotal_paise,
    shipping_paise,
    gift_wrap_paise,
    tax_paise,
    grand_total_paise,
    order_status,
    payment_status,
    preferred_gateway
  )
  values (
    p_order_ref,
    p_idempotency_key,
    p_access_token_hash,
    p_customer_name,
    p_customer_email,
    p_customer_phone,
    p_shipping_address,
    p_billing_address,
    nullif(p_gift_message, ''),
    p_gift_wrap,
    p_subtotal_paise,
    p_shipping_paise,
    p_gift_wrap_paise,
    p_tax_paise,
    p_grand_total_paise,
    case when v_is_cod then 'confirmed' else 'pending_payment' end,
    'unpaid',
    p_preferred_gateway
  )
  returning id into v_order_id;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_sku := v_item->>'sku';
    v_qty := (v_item->>'quantity')::integer;

    insert into public.order_items (
      order_id,
      product_id,
      product_slug,
      product_name,
      sku,
      variant_label,
      quantity,
      unit_price_paise,
      line_total_paise,
      image_url
    )
    values (
      v_order_id,
      v_item->>'product_id',
      v_item->>'product_slug',
      v_item->>'product_name',
      v_sku,
      v_item->>'variant_label',
      v_qty,
      (v_item->>'unit_price_paise')::integer,
      (v_item->>'line_total_paise')::integer,
      v_item->>'image_url'
    );

    if v_is_cod then
      insert into public.inventory_reservations (order_id, sku, quantity, status, expires_at)
      values (v_order_id, v_sku, v_qty, 'confirmed', v_expires_at);

      update public.product_inventory
      set stock_quantity = greatest(0, stock_quantity - v_qty),
          units_sold = units_sold + v_qty,
          updated_at = now()
      where sku = v_sku;
    else
      insert into public.inventory_reservations (order_id, sku, quantity, status, expires_at)
      values (v_order_id, v_sku, v_qty, 'active', v_expires_at);

      update public.product_inventory
      set reserved_quantity = reserved_quantity + v_qty,
          updated_at = now()
      where sku = v_sku;
    end if;
  end loop;

  insert into public.shipments (order_id, shipping_status)
  values (v_order_id, 'awaiting_fulfilment');

  return query select v_order_id, p_order_ref, true;
end;
$$;

create or replace function public.confirm_order_payment(
  p_order_id uuid,
  p_provider text,
  p_provider_order_id text,
  p_provider_payment_id text,
  p_raw_status text
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_already_paid boolean;
  v_res record;
begin
  select (payment_status = 'paid') into v_already_paid
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;

  update public.payments
  set status = 'captured',
      provider_payment_id = coalesce(p_provider_payment_id, provider_payment_id),
      raw_status = coalesce(p_raw_status, raw_status),
      verified_at = coalesce(verified_at, now()),
      updated_at = now()
  where order_id = p_order_id
    and provider = p_provider
    and provider_order_id = p_provider_order_id;

  if v_already_paid then
    return false;
  end if;

  update public.orders
  set payment_status = 'paid',
      order_status = case when order_status = 'pending_payment' then 'confirmed' else order_status end,
      updated_at = now()
  where id = p_order_id;

  for v_res in
    select id, sku, quantity, status
    from public.inventory_reservations
    where order_id = p_order_id
    for update
  loop
    if v_res.status = 'active' then
      update public.product_inventory
      set stock_quantity = greatest(0, stock_quantity - v_res.quantity),
          reserved_quantity = greatest(0, reserved_quantity - v_res.quantity),
          units_sold = units_sold + v_res.quantity,
          updated_at = now()
      where sku = v_res.sku;

      update public.inventory_reservations
      set status = 'confirmed', updated_at = now()
      where id = v_res.id;
    elsif v_res.status in ('expired', 'released') then
      -- Reservation expired before late webhook; deduct directly from stock safely
      update public.product_inventory
      set stock_quantity = greatest(0, stock_quantity - v_res.quantity),
          units_sold = units_sold + v_res.quantity,
          updated_at = now()
      where sku = v_res.sku;

      update public.inventory_reservations
      set status = 'confirmed', updated_at = now()
      where id = v_res.id;
    end if;
  end loop;

  return true;
end;
$$;

create or replace function public.release_order_reservations(
  p_order_id uuid,
  p_target_payment_status text,
  p_failure_reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_current_payment_status text;
  v_res record;
begin
  select payment_status into v_current_payment_status
  from public.orders
  where id = p_order_id
  for update;

  if not found or v_current_payment_status = 'paid' then
    return;
  end if;

  update public.orders
  set payment_status = p_target_payment_status,
      order_status = case
        when p_target_payment_status = 'cancelled' then 'cancelled'
        else order_status
      end,
      updated_at = now()
  where id = p_order_id;

  update public.payments
  set status = case
        when p_target_payment_status = 'cancelled' then 'cancelled'
        else 'failed'
      end,
      failure_reason = coalesce(p_failure_reason, failure_reason),
      updated_at = now()
  where order_id = p_order_id and status in ('created', 'pending');

  for v_res in
    select id, sku, quantity, status
    from public.inventory_reservations
    where order_id = p_order_id and status = 'active'
    for update
  loop
    update public.product_inventory
    set reserved_quantity = greatest(0, reserved_quantity - v_res.quantity),
        updated_at = now()
    where sku = v_res.sku;

    update public.inventory_reservations
    set status = 'released', updated_at = now()
    where id = v_res.id;
  end loop;
end;
$$;

-- ============================================================================
-- Role Privileges (Required for service_role & public catalogue reads)
-- ============================================================================
grant usage on schema public to anon, authenticated, service_role;
grant select on public.products, public.product_inventory to anon, authenticated;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

notify pgrst, 'reload schema';
