create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('super_admin','admin','emergency_operator','warehouse_manager','relief_worker')) default 'emergency_operator',
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.disasters (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  disaster_type text not null,
  severity text not null check (severity in ('low','moderate','high','critical')),
  status text not null default 'monitoring',
  latitude double precision,
  longitude double precision,
  source_type text not null default 'manual_demo' check (source_type in ('official','verified','manual','simulated')),
  description text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.affected_areas (
  id uuid primary key default gen_random_uuid(),
  disaster_id uuid references public.disasters(id) on delete cascade,
  name text not null,
  village text,
  district text,
  state text,
  country text default 'India',
  latitude double precision,
  longitude double precision,
  population integer check (population >= 0),
  affected_population integer check (affected_population >= 0),
  severity text not null check (severity in ('low','moderate','high','critical')),
  accessibility_status text not null default 'unknown',
  assistance_priority integer not null default 0 check (assistance_priority between 0 and 100),
  required_food integer not null default 0,
  required_water integer not null default 0,
  required_medicines integer not null default 0,
  required_emergency_kits integer not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.emergency_requests (
  id uuid primary key default gen_random_uuid(),
  disaster_id uuid references public.disasters(id),
  affected_area_id uuid references public.affected_areas(id),
  requester_name text not null,
  contact_number text,
  location text,
  latitude double precision,
  longitude double precision,
  category text not null,
  item_name text not null,
  quantity integer not null check (quantity >= 0),
  affected_people integer not null default 0 check (affected_people >= 0),
  urgency text not null check (urgency in ('low','moderate','high','critical')),
  status text not null default 'new',
  description text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.warehouses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  city text,
  district text,
  state text,
  country text default 'India',
  latitude double precision,
  longitude double precision,
  storage_capacity numeric(12,2),
  utilization_percent integer check (utilization_percent between 0 and 100),
  operational_status text not null default 'operational',
  manager_id uuid references public.profiles(id),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.inventory_items (
  id uuid primary key default gen_random_uuid(),
  warehouse_id uuid not null references public.warehouses(id) on delete cascade,
  name text not null,
  sku text,
  category text not null,
  description text,
  quantity integer not null default 0 check (quantity >= 0),
  reserved_quantity integer not null default 0 check (reserved_quantity >= 0),
  dispatched_quantity integer not null default 0 check (dispatched_quantity >= 0),
  minimum_stock_level integer not null default 0,
  unit text not null default 'units',
  batch_number text,
  expiry_date date,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint inventory_reservation_limit check (reserved_quantity <= quantity),
  unique (warehouse_id, sku)
);

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  registration_number text not null unique,
  vehicle_type text not null,
  capacity numeric(12,2) not null check (capacity > 0),
  capacity_unit text not null default 'kg',
  driver_name text,
  driver_contact text,
  current_latitude double precision,
  current_longitude double precision,
  assigned_warehouse_id uuid references public.warehouses(id),
  status text not null default 'available',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.relief_orders (
  id uuid primary key default gen_random_uuid(),
  disaster_id uuid references public.disasters(id),
  affected_area_id uuid references public.affected_areas(id),
  warehouse_id uuid references public.warehouses(id),
  vehicle_id uuid references public.vehicles(id),
  priority text not null default 'moderate',
  status text not null default 'draft',
  approved_by uuid references public.profiles(id),
  approved_at timestamptz,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.relief_order_items (
  id uuid primary key default gen_random_uuid(),
  relief_order_id uuid not null references public.relief_orders(id) on delete cascade,
  inventory_item_id uuid not null references public.inventory_items(id),
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.deliveries (
  id uuid primary key default gen_random_uuid(),
  relief_order_id uuid not null references public.relief_orders(id) on delete cascade,
  vehicle_id uuid references public.vehicles(id),
  destination_area_id uuid references public.affected_areas(id),
  status text not null default 'pending',
  dispatch_time timestamptz,
  estimated_arrival timestamptz,
  actual_arrival timestamptz,
  current_latitude double precision,
  current_longitude double precision,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  workflow_name text not null,
  disaster_id uuid references public.disasters(id),
  status text not null default 'running',
  approval_status text not null default 'not_required',
  state jsonb not null default '{}'::jsonb,
  final_report jsonb,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.agent_logs (
  id uuid primary key default gen_random_uuid(),
  agent_run_id uuid not null references public.agent_runs(id) on delete cascade,
  agent_name text not null,
  status text not null,
  duration_ms integer,
  input_state jsonb,
  output_state jsonb,
  error_message text,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  message text,
  read_at timestamptz,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  action text not null,
  entity_type text,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_disasters_status on public.disasters(status);
create index if not exists idx_affected_areas_disaster on public.affected_areas(disaster_id);
create index if not exists idx_requests_status on public.emergency_requests(status);
create index if not exists idx_inventory_warehouse on public.inventory_items(warehouse_id);
create index if not exists idx_vehicles_status on public.vehicles(status);
create index if not exists idx_orders_status on public.relief_orders(status);
create index if not exists idx_deliveries_status on public.deliveries(status);
create index if not exists idx_agent_runs_status on public.agent_runs(status);

alter table public.profiles enable row level security;
alter table public.disasters enable row level security;
alter table public.affected_areas enable row level security;
alter table public.emergency_requests enable row level security;
alter table public.warehouses enable row level security;
alter table public.inventory_items enable row level security;
alter table public.vehicles enable row level security;
alter table public.relief_orders enable row level security;
alter table public.relief_order_items enable row level security;
alter table public.deliveries enable row level security;
alter table public.agent_runs enable row level security;
alter table public.agent_logs enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;

create policy "Authenticated users can read operational records" on public.disasters for select to authenticated using (true);
create policy "Authenticated users can read areas" on public.affected_areas for select to authenticated using (true);
create policy "Authenticated users can read requests" on public.emergency_requests for select to authenticated using (true);
create policy "Authenticated users can read warehouses" on public.warehouses for select to authenticated using (true);
create policy "Authenticated users can read inventory" on public.inventory_items for select to authenticated using (true);
create policy "Authenticated users can read vehicles" on public.vehicles for select to authenticated using (true);
create policy "Authenticated users can read orders" on public.relief_orders for select to authenticated using (true);
create policy "Authenticated users can read deliveries" on public.deliveries for select to authenticated using (true);
create policy "Users can read own notifications" on public.notifications for select to authenticated using (recipient_id = auth.uid() or recipient_id is null);

create or replace function public.reserve_inventory(p_item_id uuid, p_quantity integer)
returns public.inventory_items
language plpgsql
security definer
set search_path = public
as $$
declare
  updated public.inventory_items;
begin
  if p_quantity is null or p_quantity <= 0 then
    raise exception 'Reservation quantity must be positive';
  end if;

  update public.inventory_items
  set reserved_quantity = reserved_quantity + p_quantity,
      updated_at = now()
  where id = p_item_id
    and (quantity - reserved_quantity) >= p_quantity
  returning * into updated;

  if updated.id is null then
    raise exception 'Insufficient available inventory';
  end if;

  return updated;
end;
$$;

create or replace function public.release_inventory(p_item_id uuid, p_quantity integer)
returns public.inventory_items
language plpgsql
security definer
set search_path = public
as $$
declare
  updated public.inventory_items;
begin
  if p_quantity is null or p_quantity <= 0 then
    raise exception 'Release quantity must be positive';
  end if;

  update public.inventory_items
  set reserved_quantity = greatest(reserved_quantity - p_quantity, 0),
      updated_at = now()
  where id = p_item_id
  returning * into updated;

  if updated.id is null then
    raise exception 'Inventory item not found';
  end if;

  return updated;
end;
$$;

revoke all on function public.reserve_inventory(uuid, integer) from public;
revoke all on function public.release_inventory(uuid, integer) from public;

create or replace function public.current_profile_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

create policy "Operations staff can manage disasters" on public.disasters for all to authenticated
using (public.current_profile_role() in ('super_admin','admin','emergency_operator'))
with check (public.current_profile_role() in ('super_admin','admin','emergency_operator'));

create policy "Operations staff can manage areas" on public.affected_areas for all to authenticated
using (public.current_profile_role() in ('super_admin','admin','emergency_operator'))
with check (public.current_profile_role() in ('super_admin','admin','emergency_operator'));

create policy "Operations staff can manage requests" on public.emergency_requests for all to authenticated
using (public.current_profile_role() in ('super_admin','admin','emergency_operator','relief_worker'))
with check (public.current_profile_role() in ('super_admin','admin','emergency_operator','relief_worker'));

create policy "Warehouse and admin staff can manage inventory" on public.inventory_items for all to authenticated
using (public.current_profile_role() in ('super_admin','admin','warehouse_manager'))
with check (public.current_profile_role() in ('super_admin','admin','warehouse_manager'));

create policy "Admins can manage vehicles" on public.vehicles for all to authenticated
using (public.current_profile_role() in ('super_admin','admin','emergency_operator'))
with check (public.current_profile_role() in ('super_admin','admin','emergency_operator'));

create policy "Admins can manage relief orders" on public.relief_orders for all to authenticated
using (public.current_profile_role() in ('super_admin','admin','emergency_operator'))
with check (public.current_profile_role() in ('super_admin','admin','emergency_operator'));

create policy "Relief staff can manage deliveries" on public.deliveries for all to authenticated
using (public.current_profile_role() in ('super_admin','admin','emergency_operator','relief_worker'))
with check (public.current_profile_role() in ('super_admin','admin','emergency_operator','relief_worker'));

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger set_disasters_updated_at before update on public.disasters for each row execute function public.set_updated_at();
create trigger set_areas_updated_at before update on public.affected_areas for each row execute function public.set_updated_at();
create trigger set_requests_updated_at before update on public.emergency_requests for each row execute function public.set_updated_at();
create trigger set_warehouses_updated_at before update on public.warehouses for each row execute function public.set_updated_at();
create trigger set_inventory_updated_at before update on public.inventory_items for each row execute function public.set_updated_at();
create trigger set_vehicles_updated_at before update on public.vehicles for each row execute function public.set_updated_at();
create trigger set_orders_updated_at before update on public.relief_orders for each row execute function public.set_updated_at();
create trigger set_deliveries_updated_at before update on public.deliveries for each row execute function public.set_updated_at();
