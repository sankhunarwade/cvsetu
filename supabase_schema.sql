-- CVSetu Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Run this in your Supabase SQL Editor

-- 1. Profiles Table
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  email text,
  avatar_url text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'avatar_url', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Resumes Table
create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default 'Untitled Resume',
  template_id text not null default 'modern-executive',
  data jsonb not null default '{}'::jsonb,
  style_config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists resumes_user_id_idx on public.resumes (user_id, updated_at desc);

alter table public.resumes enable row level security;

create policy "Users can view own resumes"
  on public.resumes for select
  using (auth.uid() = user_id);

create policy "Users can insert own resumes"
  on public.resumes for insert
  with check (auth.uid() = user_id);

create policy "Users can update own resumes"
  on public.resumes for update
  using (auth.uid() = user_id);

create policy "Users can delete own resumes"
  on public.resumes for delete
  using (auth.uid() = user_id);

-- 3. Unlocked Premium Templates Table (₹30 Razorpay Unlocks)
create table if not exists public.unlocked_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  template_id text not null,
  payment_id text not null,
  amount_paid integer not null default 30,
  unlocked_at timestamptz not null default now(),
  unique (user_id, template_id)
);

create index if not exists unlocked_templates_user_idx on public.unlocked_templates (user_id);

alter table public.unlocked_templates enable row level security;

create policy "Users can view own unlocked templates"
  on public.unlocked_templates for select
  using (auth.uid() = user_id);

create policy "Users can insert own unlocked templates"
  on public.unlocked_templates for insert
  with check (auth.uid() = user_id);

-- =====================================================================
-- 4. ADMIN TABLES & ROW LEVEL SECURITY (Restricted to admin@cvsetu.com)
-- =====================================================================

-- Helper check: (auth.jwt() ->> 'email') = 'admin@cvsetu.com'
-- Optional: also grant admin read/manage access to profiles, resumes, and unlocked_templates
create policy "Admin can view all profiles"
  on public.profiles for select
  using ((auth.jwt() ->> 'email') = 'admin@cvsetu.com');

create policy "Admin can view all resumes"
  on public.resumes for select
  using ((auth.jwt() ->> 'email') = 'admin@cvsetu.com');

create policy "Admin can manage all unlocked templates"
  on public.unlocked_templates for all
  using ((auth.jwt() ->> 'email') = 'admin@cvsetu.com')
  with check ((auth.jwt() ->> 'email') = 'admin@cvsetu.com');

-- 4A. FAQs Table (Public reads published rows; Admin has full CRUD)
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.faqs enable row level security;

create policy "Public can read published FAQs"
  on public.faqs for select
  using (published = true or (auth.jwt() ->> 'email') = 'admin@cvsetu.com');

create policy "Admin can insert FAQs"
  on public.faqs for insert
  with check ((auth.jwt() ->> 'email') = 'admin@cvsetu.com');

create policy "Admin can update FAQs"
  on public.faqs for update
  using ((auth.jwt() ->> 'email') = 'admin@cvsetu.com');

create policy "Admin can delete FAQs"
  on public.faqs for delete
  using ((auth.jwt() ->> 'email') = 'admin@cvsetu.com');

-- 4B. Payment History Table (Razorpay)
create table if not exists public.payment_history (
  id uuid primary key default gen_random_uuid(),
  payment_id text not null,
  order_id text,
  user_id uuid references auth.users (id) on delete set null,
  user_email text not null,
  template_id text not null,
  amount integer not null default 30,
  status text not null default 'Success',
  created_at timestamptz not null default now()
);

alter table public.payment_history enable row level security;

create policy "Admin can manage payment history"
  on public.payment_history for all
  using ((auth.jwt() ->> 'email') = 'admin@cvsetu.com')
  with check ((auth.jwt() ->> 'email') = 'admin@cvsetu.com');

-- 4C. Template Overrides Table (Free/Paid, Price, Visibility, Priority)
create table if not exists public.admin_template_overrides (
  template_id text primary key,
  is_premium boolean not null default false,
  price integer not null default 30,
  visible boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.admin_template_overrides enable row level security;

create policy "Public can read template overrides"
  on public.admin_template_overrides for select
  using (true);

create policy "Admin can manage template overrides"
  on public.admin_template_overrides for all
  using ((auth.jwt() ->> 'email') = 'admin@cvsetu.com')
  with check ((auth.jwt() ->> 'email') = 'admin@cvsetu.com');

-- 4D. Global Admin Settings Table
create table if not exists public.admin_settings (
  id text primary key default 'global',
  default_unlock_price integer not null default 30,
  maintenance_mode boolean not null default false,
  promo_codes jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.admin_settings enable row level security;

create policy "Public can read global settings"
  on public.admin_settings for select
  using (true);

create policy "Admin can manage global settings"
  on public.admin_settings for all
  using ((auth.jwt() ->> 'email') = 'admin@cvsetu.com')
  with check ((auth.jwt() ->> 'email') = 'admin@cvsetu.com');
