-- ==========================================================================
-- PUREMARK - PRODUCTION DATABASE HARDENING MIGRATION
-- Enforces Row-Level Security (RLS), time-bound nonces, and user-profile role checks.
-- ==========================================================================

-- 1. Alter wallet_nonces table to include expires_at if it does not exist
alter table public.wallet_nonces add column if not exists expires_at timestamp with time zone;

-- 2. Enable Row-Level Security (RLS) across all tables
alter table public.users enable row level security;
alter table public.products enable row level security;
alter table public.verification_history enable row level security;
alter table public.wallet_nonces enable row level security;

-- 3. Clear open public policies to enforce default-deny posture
drop policy if exists "Allow public read" on public.users;
drop policy if exists "Allow public insert" on public.users;
drop policy if exists "Allow public update" on public.users;
drop policy if exists "Allow public read" on public.products;
drop policy if exists "Allow public insert" on public.products;
drop policy if exists "Allow public update" on public.products;
drop policy if exists "Allow public read" on public.verification_history;
drop policy if exists "Allow public insert" on public.verification_history;
drop policy if exists "Allow public read" on public.wallet_nonces;
drop policy if exists "Allow public insert" on public.wallet_nonces;
drop policy if exists "Allow public update" on public.wallet_nonces;

-- 4. Establish safe production-grade policies

-- Profiles (public.users):
-- Any guest can view public profiles. Authenticated users can insert/update only their own matching UUID profile.
create policy "Profiles select public" on public.users for select using (true);
create policy "Profiles insert owner" on public.users for insert with check (auth.uid() = id);
create policy "Profiles update owner" on public.users for update using (auth.uid() = id);

-- Handbag Products (public.products):
-- Any guest can view handbag digital twins. Only authenticated users with 'Manufacturer' role can insert products.
-- Only the current owner or manufacturer can update product details (e.g. status or ownership transfers).
create policy "Products select public" on public.products for select using (true);
create policy "Products insert manufacturer" on public.products for insert with check (
  exists (select 1 from public.users where id = auth.uid() and role = 'Manufacturer')
);
create policy "Products update owner" on public.products for update using (
  exists (
    select 1 from public.users 
    where id = auth.uid() 
    and (
      lower(wallet_address) = lower(current_owner) 
      or role = 'Manufacturer'
    )
  )
);

-- 4. Scan Audits (public.verification_history):
-- Verification logs can be viewed publicly. Authenticated users can only record histories mapping their own session.
create policy "History select public" on public.verification_history for select using (true);
create policy "History insert authenticated" on public.verification_history for insert with check (
  auth.uid() = user_id or user_id is null
);

-- 5. Nonces (public.wallet_nonces):
-- Open policies are allowed since wallet challenge handshakes are performed before a user is authenticated.
create policy "Nonces select public" on public.wallet_nonces for select using (true);
create policy "Nonces insert public" on public.wallet_nonces for insert with check (true);
create policy "Nonces update public" on public.wallet_nonces for update using (true);
