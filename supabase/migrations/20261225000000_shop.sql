-- J Home Improvement shop

-- What can be bought. Edit prices in the Supabase Table Editor: 125000 means $1,250.00.
-- An item without a price is shown with "Ask for a price" and cannot be bought.
create table public.products (
  id text primary key,
  category text not null,
  name text not null,
  price_cents integer check (price_cents > 0),
  details text check (char_length(details) <= 300), -- size, material, what is included
  active boolean not null default true
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'paid')),
  items jsonb not null,
  total_cents integer not null,
  currency text not null,
  stripe_session_id text unique,
  paid_at timestamptz,
  paid_cents integer,
  customer_name text,
  customer_email text,
  customer_phone text,
  address jsonb
);

create table public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 200),
  email text not null check (char_length(email) between 3 and 320),
  phone text check (char_length(phone) <= 50),
  type text not null check (char_length(type) <= 100),
  message text not null check (char_length(message) between 1 and 5000)
);

-- Visitors may read active products and send a quote request. Nothing else.
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.quote_requests enable row level security;

revoke all on public.products, public.orders, public.quote_requests from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert (name, email, phone, type, message) on public.quote_requests to anon, authenticated;
grant all on public.products, public.orders, public.quote_requests to service_role;

create policy "Anyone can see active products" on public.products
  for select to anon, authenticated using (active);
create policy "Anyone can ask for a quote" on public.quote_requests
  for insert to anon, authenticated with check (true);

insert into public.products (id, category, name) values
  ('operatory-rear-cabinets', 'operatory', 'Rear cabinets'),
  ('operatory-side-cabinets', 'operatory', 'Side cabinets'),
  ('operatory-centre-islands', 'operatory', 'Centre islands'),
  ('operatory-assistant-cabinets', 'operatory', 'Assistant cabinets'),
  ('sterilization-sterilization-stations', 'sterilization', 'Sterilization stations'),
  ('sterilization-instrument-storage', 'sterilization', 'Instrument storage'),
  ('sterilization-clean-dirty-separation-cabinets', 'sterilization', 'Clean/dirty separation cabinets'),
  ('laboratory-lab-workstations', 'laboratory', 'Lab workstations'),
  ('laboratory-storage-cabinets', 'laboratory', 'Storage cabinets'),
  ('laboratory-workbenches', 'laboratory', 'Workbenches'),
  ('xray-equipment-storage', 'xray', 'Equipment storage'),
  ('xray-workstations', 'xray', 'Workstations'),
  ('reception-custom-reception-desks', 'reception', 'Custom reception desks'),
  ('reception-filing-cabinets', 'reception', 'Filing cabinets'),
  ('reception-storage-units', 'reception', 'Storage units'),
  ('storage-wall-mounted-cabinets', 'storage', 'Wall-mounted cabinets'),
  ('storage-tall-cabinets', 'storage', 'Tall cabinets'),
  ('storage-drawer-units', 'storage', 'Drawer units'),
  ('treatment-sink-cabinets', 'treatment', 'Sink cabinets'),
  ('treatment-mobile-cabinets', 'treatment', 'Mobile cabinets'),
  ('treatment-procedure-workstations', 'treatment', 'Procedure workstations'),
  ('countertops-quartz', 'countertops', 'Quartz'),
  ('countertops-solid-surface', 'countertops', 'Solid surface'),
  ('countertops-commercial-grade-laminate', 'countertops', 'Commercial-grade laminate'),
  ('millwork-custom-shelving', 'millwork', 'Custom shelving'),
  ('millwork-partitions', 'millwork', 'Partitions'),
  ('millwork-built-in-furniture', 'millwork', 'Built-in furniture');
