-- Mini Tracker: items table with Row Level Security
-- Run this in Supabase Dashboard → SQL Editor

-- Custom enum for item status
create type public.item_status as enum ('pending', 'done');

-- Items table
create table public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  amount numeric(12, 2) not null default 0,
  status public.item_status not null default 'pending',
  created_at timestamptz not null default now()
);

-- Index for faster per-user queries
create index items_user_id_created_at_idx on public.items (user_id, created_at desc);

-- Enable RLS
alter table public.items enable row level security;

-- Users can only read their own items
create policy "Users can view own items"
  on public.items for select
  using (auth.uid() = user_id);

-- Users can only insert their own items
create policy "Users can insert own items"
  on public.items for insert
  with check (auth.uid() = user_id);

-- Users can only update their own items
create policy "Users can update own items"
  on public.items for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Users can only delete their own items
create policy "Users can delete own items"
  on public.items for delete
  using (auth.uid() = user_id);

-- Enable realtime for live list updates
alter publication supabase_realtime add table public.items;
