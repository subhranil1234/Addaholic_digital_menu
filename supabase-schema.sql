-- Run this once in your free Supabase SQL Editor to enable permanent cross-device counter sync
create table if not exists public.addaholic_orders (
  id text primary key,
  token_number integer not null,
  token_date text not null,
  table_number text not null,
  items jsonb not null,
  notes text,
  total_amount numeric not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create index if not exists idx_addaholic_orders_date_token
  on public.addaholic_orders (token_date, token_number desc);
