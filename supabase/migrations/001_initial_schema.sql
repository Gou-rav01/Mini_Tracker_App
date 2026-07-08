create type public.item_status as enum ('pending', 'done');

create table public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  amount numeric(12, 2) not null default 0,
  status public.item_status not null default 'pending',
  created_at timestamptz not null default now()
);

create index items_user_id_created_at_idx on public.items (user_id, created_at desc);

alter table public.items enable row level security;

create policy "select own items"
  on public.items for select
  using (auth.uid() = user_id);

create policy "insert own items"
  on public.items for insert
  with check (auth.uid() = user_id);

create policy "update own items"
  on public.items for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "delete own items"
  on public.items for delete
  using (auth.uid() = user_id);

alter publication supabase_realtime add table public.items;
