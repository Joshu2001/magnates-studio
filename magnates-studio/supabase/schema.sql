-- Regaarder Motion — Supabase Postgres Schema
-- Run this once in Supabase Dashboard -> SQL Editor

create table if not exists public.rg_users (
  id text primary key,
  name text not null,
  email text unique not null,
  password_hash text,
  plan_id text not null default 'free',
  owned_packs jsonb not null default '[]'::jsonb,
  provider text not null default 'email',
  stripe_customer_id text,
  stripe_subscription_id text,
  subscription_status text,
  created_at bigint not null
);

create table if not exists public.rg_sessions (
  token text primary key,
  user_id text not null references public.rg_users(id) on delete cascade,
  created_at bigint not null,
  expires_at bigint not null
);

create table if not exists public.rg_magic_links (
  token text primary key,
  email text not null,
  name text not null,
  expires_at bigint not null
);

create table if not exists public.rg_cloud_projects (
  user_id text not null references public.rg_users(id) on delete cascade,
  project_id text not null,
  project_name text,
  state jsonb not null,
  saved_at bigint not null,
  synced_at bigint not null,
  primary key (user_id, project_id)
);

create table if not exists public.rg_usage_monthly (
  user_id text not null references public.rg_users(id) on delete cascade,
  month_key text not null,
  exports_this_month integer not null default 0,
  premium_assets_this_month integer not null default 0,
  last_export_at bigint,
  primary key (user_id, month_key)
);

create table if not exists public.rg_funnel_events (
  id text primary key,
  event text not null,
  variant text not null default 'core',
  user_id text references public.rg_users(id) on delete set null,
  session_id text,
  meta jsonb not null default '{}'::jsonb,
  created_at bigint not null
);
