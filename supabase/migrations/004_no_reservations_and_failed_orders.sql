-- ============================================================================
-- Migration 004: Remove pre-payment inventory reservations & sync failed orders
--   - Online orders no longer reserve stock while awaiting payment.
--   - Stock is deducted only upon confirmed payment (or immediately for COD).
--   - Failed payments mark orders.order_status = 'failed' alongside payment_status = 'failed'.
-- ============================================================================

-- 1. Allow 'failed' as an order_status value
alter table public.orders
  drop constraint if exists orders_order_status_check;

alter table public.orders
  add constraint orders_order_status_check
  check (
    order_status in (
      'pending_payment',
      'confirmed',
      'processing',
      'dispatched',
      'delivered',
      'cancelled',
      'failed',
      'refunded'
    )
  );

-- 2. Release any lingering active reservations created under previous versions
with active_res as (
  update public.inventory_reservations
  set status = 'released', updated_at = now()
  where status = 'active'
  returning sku, quantity
),
agg as (
  select sku, sum(quantity)::integer as total_qty
  from active_res
  group by sku
)
update public.product_inventory pi
set reserved_quantity = greatest(0, pi.reserved_quantity - agg.total_qty),
    updated_at = now()
from agg
where pi.sku = agg.sku;

-- 3. Update Order Creation RPC: check stock availability without locking/reserving for unpaid online orders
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
  p_items jsonb,
  p_user_id uuid default null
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
    user_id,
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
    p_user_id,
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
    end if;
    -- Online orders do not reserve inventory; stock is deducted once payment is confirmed.
  end loop;

  insert into public.shipments (order_id, shipping_status)
  values (v_order_id, 'awaiting_fulfilment');

  return query select v_order_id, p_order_ref, true;
end;
$$;

-- 4. Update Confirm Payment RPC: deduct stock directly from order_items when no reservation row exists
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
  v_item record;
  v_had_reservations boolean := false;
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
      order_status = case
        when order_status in ('pending_payment', 'failed', 'cancelled') then 'confirmed'
        else order_status
      end,
      updated_at = now()
  where id = p_order_id;

  for v_res in
    select id, sku, quantity, status
    from public.inventory_reservations
    where order_id = p_order_id
    for update
  loop
    v_had_reservations := true;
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

  if not v_had_reservations then
    for v_item in
      select sku, sum(quantity)::integer as qty
      from public.order_items
      where order_id = p_order_id
      group by sku
    loop
      update public.product_inventory
      set stock_quantity = greatest(0, stock_quantity - v_item.qty),
          units_sold = units_sold + v_item.qty,
          updated_at = now()
      where sku = v_item.sku;
    end loop;
  end if;

  return true;
end;
$$;

-- 5. Update Fail / Cancel Payment RPC: mirror failed/cancelled payment to order_status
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
        when p_target_payment_status in ('cancelled', 'failed') then p_target_payment_status
        else order_status
      end,
      cancellation_reason = coalesce(nullif(trim(p_failure_reason), ''), cancellation_reason),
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

-- 6. Update Customer Cancellation RPC: restore stock for paid/COD orders even without reservation rows
create or replace function public.cancel_customer_order(
  p_order_id uuid,
  p_reason text default null
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order record;
  v_shipping_status text;
  v_res record;
  v_item record;
  v_had_confirmed_res boolean := false;
begin
  select id, order_status, payment_status, preferred_gateway
    into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;

  if v_order.order_status in ('cancelled', 'failed', 'refunded', 'delivered') then
    return false;
  end if;

  if v_order.order_status not in ('pending_payment', 'confirmed', 'processing') then
    raise exception 'ORDER_NOT_CANCELLABLE';
  end if;

  select shipping_status into v_shipping_status
  from public.shipments
  where order_id = p_order_id;

  if v_shipping_status in ('dispatched', 'in_transit', 'out_for_delivery', 'delivered') then
    raise exception 'ORDER_ALREADY_DISPATCHED';
  end if;

  update public.orders
  set order_status = 'cancelled',
      payment_status = case
        when payment_status = 'paid' then 'paid'
        else 'cancelled'
      end,
      cancelled_at = now(),
      cancellation_reason = coalesce(nullif(trim(p_reason), ''), cancellation_reason),
      updated_at = now()
  where id = p_order_id;

  update public.payments
  set status = 'cancelled',
      failure_reason = coalesce(nullif(trim(p_reason), ''), 'Cancelled by customer'),
      updated_at = now()
  where order_id = p_order_id and status in ('created', 'pending');

  for v_res in
    select id, sku, quantity, status
    from public.inventory_reservations
    where order_id = p_order_id and status in ('active', 'confirmed')
    for update
  loop
    if v_res.status = 'active' then
      update public.product_inventory
      set reserved_quantity = greatest(0, reserved_quantity - v_res.quantity),
          updated_at = now()
      where sku = v_res.sku;
    elsif v_res.status = 'confirmed' then
      v_had_confirmed_res := true;
      update public.product_inventory
      set stock_quantity = stock_quantity + v_res.quantity,
          units_sold = greatest(0, units_sold - v_res.quantity),
          updated_at = now()
      where sku = v_res.sku;
    end if;

    update public.inventory_reservations
    set status = 'released', updated_at = now()
    where id = v_res.id;
  end loop;

  if not v_had_confirmed_res and (v_order.payment_status = 'paid' or v_order.preferred_gateway = 'cod') then
    for v_item in
      select sku, sum(quantity)::integer as qty
      from public.order_items
      where order_id = p_order_id
      group by sku
    loop
      update public.product_inventory
      set stock_quantity = stock_quantity + v_item.qty,
          units_sold = greatest(0, units_sold - v_item.qty),
          updated_at = now()
      where sku = v_item.sku;
    end loop;
  end if;

  return true;
end;
$$;

grant execute on all functions in schema public to service_role;
notify pgrst, 'reload schema';
