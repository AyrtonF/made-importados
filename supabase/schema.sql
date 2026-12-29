-- =============================================================
-- Made Importados — schema do Supabase
-- Rode este arquivo inteiro no SQL Editor de um projeto novo.
-- Pode ser rodado de novo: usa "if not exists" / "or replace".
-- =============================================================

create extension if not exists "pgcrypto";

-- ---------- Administradoras ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- Utilitário updated_at ----------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- Catálogo ----------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  brand_id uuid references public.brands (id) on delete set null,
  category_id uuid references public.categories (id) on delete set null,
  gender text not null default 'unissex' check (gender in ('feminino', 'masculino', 'unissex')),
  family text,                       -- família olfativa (Amadeirado, Oriental, ...)
  volume_ml integer check (volume_ml > 0),
  concentration text,                -- EDP, EDT, Extrait, Parfum
  description text not null default '',
  notes_top text,
  notes_heart text,
  notes_base text,
  images text[] not null default '{}',
  price numeric(12,2) not null check (price >= 0),
  promo_price numeric(12,2) check (promo_price is null or promo_price >= 0),
  promo_starts_at timestamptz,
  promo_ends_at timestamptz,
  stock integer not null default 0 check (stock >= 0),
  featured boolean not null default false,
  active boolean not null default true,
  sort_order integer not null default 0,
  usd_ref numeric(10,4),             -- dólar do dia em que o preço foi definido
  usd_pass_through numeric(5,2) check (usd_pass_through is null or (usd_pass_through between 0 and 100)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_active_idx on public.products (active, sort_order);
create index if not exists products_category_idx on public.products (category_id);

drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at before update on public.products
for each row execute function public.set_updated_at();

create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  subtitle text not null default '',
  cta_label text,
  cta_href text,
  image_desktop text,
  image_mobile text,
  sort_order integer not null default 0,
  active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);
-- Sem imagem própria, o banner usa a do outro aparelho (true) ou não aparece ali (false)
alter table public.banners
  add column if not exists reuse_on_desktop boolean not null default true,
  add column if not exists reuse_on_mobile boolean not null default true;

-- ---------- Configurações (linha única, id = 1) ----------
create table if not exists public.settings (
  id integer primary key default 1 check (id = 1),
  whatsapp_number text not null default '5581999999999',
  instagram_handle text not null default 'made.importados',
  announcement text not null default '',
  about_text text not null default '',
  delivery_text text not null default '',
  low_stock_threshold integer not null default 3,
  usd_alert_threshold_pct numeric(5,2) not null default 3,
  usd_pass_through_pct numeric(5,2) not null default 100,
  usd_spread_pct numeric(5,2) not null default 0,
  usd_rounding text not null default 'ending90' check (usd_rounding in ('ending90', 'integer', 'none')),
  usd_apply_to_promo boolean not null default false,
  usd_dismissed_rate numeric(10,4),
  updated_at timestamptz not null default now()
);
-- Reserva de estoque
alter table public.settings
  add column if not exists reservation_hours integer not null default 24 check (reservation_hours between 1 and 720),
  add column if not exists max_qty_per_item integer not null default 3 check (max_qty_per_item between 1 and 20);
insert into public.settings (id) values (1) on conflict (id) do nothing;

-- ---------- Dólar ----------
create table if not exists public.usd_rates (
  id bigint generated always as identity primary key,
  rate numeric(10,4) not null check (rate > 0),
  source text not null,
  fetched_at timestamptz not null default now()
);
create index if not exists usd_rates_fetched_idx on public.usd_rates (fetched_at desc);

create table if not exists public.price_adjustments (
  id bigint generated always as identity primary key,
  rate numeric(10,4) not null,
  items jsonb not null,             -- [{product_id, name, old_price, new_price, old_promo, new_promo, old_usd_ref}]
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  reverted_at timestamptz
);

-- ---------- Pedidos ----------
create table if not exists public.orders (
  id bigint generated always as identity (start with 1001) primary key,
  customer_name text not null check (char_length(customer_name) between 2 and 80),
  delivery_method text not null check (delivery_method in ('entrega', 'retirada')),
  location text check (location is null or char_length(location) <= 120),
  notes text check (notes is null or char_length(notes) <= 400),
  items jsonb not null,             -- [{product_id, name, quantity, unit_price, promo}]
  subtotal numeric(12,2) not null,
  status text not null default 'novo' check (status in ('novo', 'confirmado', 'cancelado')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_status_idx on public.orders (status, created_at desc);

-- Reserva: enquanto status = 'novo' e expires_at > now(), os itens contam como reservados.
alter table public.orders
  add column if not exists expires_at timestamptz,
  add column if not exists confirmed_at timestamptz,
  add column if not exists client_hash text; -- conexão que fez o pedido (hash, nunca o IP)
create index if not exists orders_client_idx on public.orders (client_hash, created_at);
-- Pedidos criados antes destas colunas
update public.orders set expires_at = created_at + interval '24 hours' where expires_at is null;
update public.orders set confirmed_at = updated_at where status = 'confirmado' and confirmed_at is null;
create index if not exists orders_confirmed_idx on public.orders (confirmed_at) where status = 'confirmado';

drop trigger if exists orders_updated_at on public.orders;
create trigger orders_updated_at before update on public.orders
for each row execute function public.set_updated_at();

-- =============================================================
-- Regras de acesso (RLS)
-- =============================================================
alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;
alter table public.banners enable row level security;
alter table public.settings enable row level security;
alter table public.usd_rates enable row level security;
alter table public.price_adjustments enable row level security;
alter table public.orders enable row level security;

drop policy if exists "admin reads self" on public.admins;
create policy "admin reads self" on public.admins for select to authenticated using (user_id = auth.uid());

-- Leitura pública
drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories for select using (true);
drop policy if exists "public read brands" on public.brands;
create policy "public read brands" on public.brands for select using (true);
drop policy if exists "public read banners" on public.banners;
create policy "public read banners" on public.banners for select using (active or public.is_admin());

-- A vitrine (anon) lê só estas colunas; repasse, spread e dólar de referência
-- ficam para a administradora. Coluna nova que a vitrine usar entra aqui.
drop policy if exists "public read settings" on public.settings;
create policy "public read settings" on public.settings for select to anon using (true);
drop policy if exists "admin read settings" on public.settings;
create policy "admin read settings" on public.settings for select to authenticated using (public.is_admin());
drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products for select to anon using (active);
drop policy if exists "admin read products" on public.products;
create policy "admin read products" on public.products for select to authenticated using (public.is_admin());

revoke select on public.settings from anon;
grant select (id, whatsapp_number, instagram_handle, announcement, about_text, delivery_text,
  low_stock_threshold, reservation_hours, max_qty_per_item, updated_at) on public.settings to anon;
revoke select on public.products from anon;
grant select (id, name, slug, brand_id, category_id, gender, family, volume_ml, concentration, description,
  notes_top, notes_heart, notes_base, images, price, promo_price, promo_starts_at, promo_ends_at, stock,
  featured, active, sort_order, created_at, updated_at) on public.products to anon;

-- Escrita só de administradoras
do $$
declare t text;
begin
  foreach t in array array['categories','brands','products','banners'] loop
    execute format('drop policy if exists "admin write %1$s" on public.%1$I', t);
    execute format('create policy "admin write %1$s" on public.%1$I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

drop policy if exists "admin update settings" on public.settings;
create policy "admin update settings" on public.settings for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin read rates" on public.usd_rates;
create policy "admin read rates" on public.usd_rates for select to authenticated using (public.is_admin());
drop policy if exists "admin insert rates" on public.usd_rates;
create policy "admin insert rates" on public.usd_rates for insert to authenticated with check (public.is_admin());

drop policy if exists "admin read adjustments" on public.price_adjustments;
create policy "admin read adjustments" on public.price_adjustments for select to authenticated using (public.is_admin());

drop policy if exists "admin read orders" on public.orders;
create policy "admin read orders" on public.orders for select to authenticated using (public.is_admin());
drop policy if exists "admin delete orders" on public.orders;
create policy "admin delete orders" on public.orders for delete to authenticated using (public.is_admin());
-- Pedidos são criados só pela função create_order (security definer).

-- =============================================================
-- Funções (transações atômicas)
-- =============================================================

-- Preço efetivo: promoção vale se existir e estiver dentro do período.
create or replace function public.effective_price(p public.products)
returns numeric language sql stable as $$
  select case
    when p.promo_price is not null
     and p.promo_price < p.price
     and (p.promo_starts_at is null or p.promo_starts_at <= now())
     and (p.promo_ends_at is null or p.promo_ends_at > now())
    then p.promo_price else p.price end;
$$;

-- Unidades de um produto presas em pedidos aguardando (reserva ainda válida). Uso interno.
create or replace function public.reserved_quantity(p_product_id uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(sum((i->>'quantity')::integer), 0)::integer
    from public.orders o
    cross join lateral jsonb_array_elements(o.items) i
   where o.status = 'novo'
     and o.expires_at > now()
     and (i->>'product_id')::uuid = p_product_id;
$$;

revoke all on function public.reserved_quantity(uuid) from public, anon, authenticated;

-- Reservado e disponível por produto. Só expõe totais, nunca dados de clientes.
create or replace function public.product_availability()
returns table (product_id uuid, reserved integer, available integer)
language sql
stable
security definer
set search_path = public
as $$
  with r as (
    select (i->>'product_id')::uuid as pid, sum((i->>'quantity')::integer)::integer as qty
      from public.orders o
      cross join lateral jsonb_array_elements(o.items) i
     where o.status = 'novo' and o.expires_at > now()
     group by 1
  )
  select p.id, coalesce(r.qty, 0), greatest(p.stock - coalesce(r.qty, 0), 0)
    from public.products p
    left join r on r.pid = p.id
   where p.active or public.is_admin();
$$;

grant execute on function public.product_availability() to anon, authenticated;

-- Cria o pedido a partir do id + quantidade; preços sempre lidos do banco.
-- Os itens ficam reservados até expires_at.
create or replace function public.create_order(
  p_customer_name text,
  p_delivery_method text,
  p_location text,
  p_notes text,
  p_items jsonb
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item jsonb;
  v_product public.products;
  v_qty integer;
  v_price numeric;
  v_lines jsonb := '[]'::jsonb;
  v_subtotal numeric := 0;
  v_order_id bigint;
  v_hours integer;
  v_max integer;
  v_available integer;
  v_expires timestamptz;
  v_client text := nullif(nullif(current_setting('request.headers', true), '')::json->>'x-client-hash', '');
begin
  -- No máximo 10 pedidos por hora da mesma conexão, para dificultar pedidos falsos que prendem o estoque.
  if v_client is not null then
    perform pg_advisory_xact_lock(hashtext(v_client));
    if (select count(*) from public.orders
         where client_hash = v_client and created_at > now() - interval '1 hour') >= 10 then
      raise exception 'Já foram feitos 10 pedidos na última hora por esta internet. Tente mais tarde ou fale com a loja no WhatsApp.';
    end if;
  end if;

  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Sacola vazia';
  end if;
  if jsonb_array_length(p_items) > 30 then
    raise exception 'Itens demais no pedido';
  end if;

  if exists (
    select 1 from jsonb_array_elements(p_items) i
     where coalesce((i->>'quantity')::integer, 0) not between 1 and 20
  ) then
    raise exception 'Quantidade inválida';
  end if;

  select reservation_hours, max_qty_per_item into v_hours, v_max from public.settings where id = 1;
  v_hours := coalesce(v_hours, 24);
  v_max := coalesce(v_max, 3);

  -- Soma linhas repetidas do mesmo produto (senão o limite seria burlável) e
  -- trava sempre na mesma ordem, para dois pedidos simultâneos não se bloquearem.
  for v_item in
    select jsonb_build_object('product_id', x.pid, 'quantity', x.qty)
      from (select (i->>'product_id')::uuid as pid, sum((i->>'quantity')::integer) as qty
              from jsonb_array_elements(p_items) i group by 1) x
     order by x.pid
  loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty > v_max then
      raise exception 'Máximo de % por produto', case when v_max = 1 then '1 unidade' else v_max || ' unidades' end;
    end if;

    select * into v_product from public.products
      where id = (v_item->>'product_id')::uuid and active
      for update;
    if not found then
      raise exception 'Produto indisponível';
    end if;

    v_available := greatest(v_product.stock - public.reserved_quantity(v_product.id), 0);
    if v_available = 0 then
      raise exception '% acabou de esgotar', v_product.name;
    elsif v_available < v_qty then
      raise exception '% de %',
        case when v_available = 1 then 'Só resta 1 unidade' else 'Só restam ' || v_available || ' unidades' end,
        v_product.name;
    end if;

    v_price := public.effective_price(v_product);
    v_subtotal := v_subtotal + v_price * v_qty;
    v_lines := v_lines || jsonb_build_object(
      'product_id', v_product.id,
      'name', v_product.name,
      'volume_ml', v_product.volume_ml,
      'quantity', v_qty,
      'unit_price', v_price,
      'promo', v_price < v_product.price
    );
  end loop;

  v_expires := now() + v_hours * interval '1 hour';
  insert into public.orders (customer_name, delivery_method, location, notes, items, subtotal, expires_at, client_hash)
  values (trim(p_customer_name), p_delivery_method, nullif(trim(p_location), ''), nullif(trim(p_notes), ''), v_lines, v_subtotal, v_expires, v_client)
  returning id into v_order_id;

  return jsonb_build_object('order_id', v_order_id, 'items', v_lines, 'subtotal', v_subtotal, 'expires_at', v_expires);
end;
$$;

-- Só o servidor da loja (service role) cria pedidos: é ele que informa a conexão do limite acima.
revoke all on function public.create_order(text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.create_order(text, text, text, text, jsonb) to service_role;

-- Muda status do pedido e ajusta o estoque (confirmar baixa, cancelar devolve se já baixou).
-- confirmed_at é a data da venda no caixa; reabrir renova a reserva.
create or replace function public.set_order_status(p_order_id bigint, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders;
  v_item jsonb;
begin
  if not public.is_admin() then raise exception 'Acesso negado'; end if;
  if p_status not in ('novo', 'confirmado', 'cancelado') then raise exception 'Status inválido'; end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then raise exception 'Pedido não encontrado'; end if;
  if v_order.status = p_status then return; end if;

  -- saindo de confirmado: devolve estoque
  if v_order.status = 'confirmado' then
    for v_item in select * from jsonb_array_elements(v_order.items) loop
      update public.products set stock = stock + (v_item->>'quantity')::integer
       where id = (v_item->>'product_id')::uuid;
    end loop;
  end if;

  -- entrando em confirmado: baixa estoque (nunca abaixo de zero)
  if p_status = 'confirmado' then
    for v_item in select * from jsonb_array_elements(v_order.items) loop
      update public.products set stock = greatest(stock - (v_item->>'quantity')::integer, 0)
       where id = (v_item->>'product_id')::uuid;
    end loop;
  end if;

  update public.orders
     set status = p_status,
         confirmed_at = case when p_status = 'confirmado' then now() end,
         expires_at = case when p_status = 'novo'
           then now() + coalesce((select reservation_hours from public.settings where id = 1), 24) * interval '1 hour'
           else expires_at end
   where id = p_order_id;
end;
$$;

grant execute on function public.set_order_status(bigint, text) to authenticated;

-- Aplica um reajuste do dólar: p_items = [{product_id, new_price, new_promo?}]
create or replace function public.apply_price_adjustment(p_rate numeric, p_items jsonb)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item jsonb;
  v_product public.products;
  v_log jsonb := '[]'::jsonb;
  v_new_promo numeric;
  v_id bigint;
begin
  if not public.is_admin() then raise exception 'Acesso negado'; end if;
  if p_rate is null or p_rate <= 0 then raise exception 'Cotação inválida'; end if;

  for v_item in select * from jsonb_array_elements(p_items) loop
    select * into v_product from public.products where id = (v_item->>'product_id')::uuid for update;
    if not found then continue; end if;

    v_new_promo := case when v_item ? 'new_promo' and v_item->>'new_promo' is not null
                        then (v_item->>'new_promo')::numeric else v_product.promo_price end;

    v_log := v_log || jsonb_build_object(
      'product_id', v_product.id,
      'name', v_product.name,
      'old_price', v_product.price,
      'new_price', (v_item->>'new_price')::numeric,
      'old_promo', v_product.promo_price,
      'new_promo', v_new_promo,
      'old_usd_ref', v_product.usd_ref
    );

    update public.products
       set price = (v_item->>'new_price')::numeric,
           promo_price = v_new_promo,
           usd_ref = p_rate
     where id = v_product.id;
  end loop;

  insert into public.price_adjustments (rate, items, created_by)
  values (p_rate, v_log, auth.uid())
  returning id into v_id;

  update public.settings set usd_dismissed_rate = null where id = 1;
  return v_id;
end;
$$;

grant execute on function public.apply_price_adjustment(numeric, jsonb) to authenticated;

-- Desfaz um reajuste (volta preço, promoção e dólar de referência de antes)
create or replace function public.revert_price_adjustment(p_id bigint)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_adj public.price_adjustments;
  v_item jsonb;
begin
  if not public.is_admin() then raise exception 'Acesso negado'; end if;
  select * into v_adj from public.price_adjustments where id = p_id for update;
  if not found or v_adj.reverted_at is not null then raise exception 'Reajuste não encontrado ou já desfeito'; end if;

  for v_item in select * from jsonb_array_elements(v_adj.items) loop
    update public.products
       set price = (v_item->>'old_price')::numeric,
           promo_price = nullif(v_item->>'old_promo', '')::numeric,
           usd_ref = nullif(v_item->>'old_usd_ref', '')::numeric
     where id = (v_item->>'product_id')::uuid;
  end loop;

  update public.price_adjustments set reverted_at = now() where id = p_id;
end;
$$;

grant execute on function public.revert_price_adjustment(bigint) to authenticated;

-- Promoção em lote: percentual sobre o preço cheio de vários produtos
create or replace function public.apply_bulk_promo(
  p_product_ids uuid[], p_percent numeric, p_starts timestamptz, p_ends timestamptz
) returns integer
language plpgsql
security definer
set search_path = public
as $$
declare v_count integer;
begin
  if not public.is_admin() then raise exception 'Acesso negado'; end if;
  if p_percent <= 0 or p_percent >= 90 then raise exception 'Percentual inválido'; end if;
  update public.products
     -- arredonda para baixo no final ,90 (ex.: 269,91 -> 269,90; 413,10 -> 412,90)
     set promo_price = greatest(
           case when floor(price * (1 - p_percent / 100)) + 0.90 > price * (1 - p_percent / 100)
                then floor(price * (1 - p_percent / 100)) - 0.10
                else floor(price * (1 - p_percent / 100)) + 0.90 end,
           0.90),
         promo_starts_at = p_starts,
         promo_ends_at = p_ends
   where id = any(p_product_ids);
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

grant execute on function public.apply_bulk_promo(uuid[], numeric, timestamptz, timestamptz) to authenticated;

-- =============================================================
-- Storage: bucket público para fotos
-- =============================================================
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "admin upload media" on storage.objects;
create policy "admin upload media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "admin update media" on storage.objects;
create policy "admin update media" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin());
drop policy if exists "admin delete media" on storage.objects;
create policy "admin delete media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());
