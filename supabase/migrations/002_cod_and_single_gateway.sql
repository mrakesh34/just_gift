-- ============================================================================
-- Migration 002: Cash on Delivery (COD) Support
-- Safe to run on top of 001_initial_schema.sql in Supabase SQL Editor.
-- ============================================================================

alter table public.orders
  drop constraint if exists orders_preferred_gateway_check;

alter table public.orders
  add constraint orders_preferred_gateway_check
  check (preferred_gateway in ('cashfree', 'razorpay', 'cod'));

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
  perform public.release_expired_reservations();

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

-- Ensure service_role and public catalogue roles have explicit table/sequence/RPC privileges
grant usage on schema public to anon, authenticated, service_role;
grant select on public.products, public.product_inventory to anon, authenticated;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

notify pgrst, 'reload schema';
