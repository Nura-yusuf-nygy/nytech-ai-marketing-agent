-- Run this in Supabase SQL Editor when credentials are configured.
create table if not exists public.marketing_contents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null,
  platform text not null,
  status text not null check (status in ('draft','scheduled','published')),
  date date not null,
  created_at timestamptz not null default now()
);
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  objective text,
  platforms text[] not null default '{}',
  duration text,
  output text,
  created_at timestamptz not null default now()
);
create table if not exists public.brand_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  profile jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  company text,
  source text,
  status text not null check (status in ('New','Contacted','Qualified','Converted','Lost')),
  notes text,
  created_at timestamptz not null default now()
);
-- Commercial SaaS state. Only server-side webhooks should write these records.
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free','starter','growth','business')),
  status text not null default 'inactive' check (status in ('inactive','trialing','active','past_due','cancelled')),
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);
create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_user_id uuid not null references auth.users(id) on delete cascade,
  member_user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','admin','member','viewer')),
  created_at timestamptz not null default now(),
  unique (workspace_user_id, member_user_id)
);

alter table public.marketing_contents enable row level security;
alter table public.campaigns enable row level security;
alter table public.brand_profiles enable row level security;
alter table public.leads enable row level security;
alter table public.subscriptions enable row level security;
alter table public.workspace_members enable row level security;

drop policy if exists "own contents" on public.marketing_contents;
create policy "own contents" on public.marketing_contents for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own campaigns" on public.campaigns;
create policy "own campaigns" on public.campaigns for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own brand" on public.brand_profiles;
create policy "own brand" on public.brand_profiles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own leads" on public.leads;
create policy "own leads" on public.leads for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own subscription" on public.subscriptions;
create policy "own subscription" on public.subscriptions for select using (auth.uid() = user_id);

drop policy if exists "workspace members visible to owner or member" on public.workspace_members;
create policy "workspace members visible to owner or member" on public.workspace_members for select using (auth.uid() = workspace_user_id or auth.uid() = member_user_id);

alter table public.subscriptions add column if not exists flutterwave_customer_id text;
alter table public.subscriptions add column if not exists flutterwave_transaction_id text;
