-- Tables are prefixed with quickwrite_ because this Supabase project is
-- shared across multiple apps (counterapp, todolist, etc.) — generic names
-- like `notes` or `categories` would collide with an existing table there.

-- Categories (per-user, dynamic — user can add/rename/delete their own)
create table if not exists quickwrite_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  color text not null default '#6366f1',
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

-- Notes
create table if not exists quickwrite_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text,
  content text not null,
  category_id uuid references quickwrite_categories(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Archive: null = active, timestamp = archived at that moment.
-- Separate `alter` so it also applies to tables created before this column existed.
alter table quickwrite_notes add column if not exists archived_at timestamptz;

-- Pin: null = not pinned, timestamp = pinned at that moment. Pinned notes show first.
alter table quickwrite_notes add column if not exists pinned_at timestamptz;

-- Manual order: lower position shows first. New notes get -epoch(now), so they land
-- on top; moving a card sets its position between its new neighbours.
alter table quickwrite_notes add column if not exists position double precision;
update quickwrite_notes set position = -extract(epoch from created_at) where position is null;
alter table quickwrite_notes alter column position set default (-extract(epoch from now()))::double precision;
alter table quickwrite_notes alter column position set not null;

create index if not exists quickwrite_notes_user_id_idx on quickwrite_notes (user_id);
create index if not exists quickwrite_notes_user_id_category_idx on quickwrite_notes (user_id, category_id);

-- Keep updated_at current on every update
create or replace function quickwrite_set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists quickwrite_notes_set_updated_at on quickwrite_notes;
create trigger quickwrite_notes_set_updated_at
before update on quickwrite_notes
for each row execute function quickwrite_set_updated_at();

-- Row Level Security: every row is only visible/writable by its owner
alter table quickwrite_categories enable row level security;
alter table quickwrite_notes enable row level security;

create policy "select own categories" on quickwrite_categories for select using (auth.uid() = user_id);
create policy "insert own categories" on quickwrite_categories for insert with check (auth.uid() = user_id);
create policy "update own categories" on quickwrite_categories for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own categories" on quickwrite_categories for delete using (auth.uid() = user_id);

create policy "select own notes" on quickwrite_notes for select using (auth.uid() = user_id);
create policy "insert own notes" on quickwrite_notes for insert with check (auth.uid() = user_id);
create policy "update own notes" on quickwrite_notes for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own notes" on quickwrite_notes for delete using (auth.uid() = user_id);

-- Note: the 4 starter categories (Idea/Question/General/Answer) are seeded
-- client-side the first time a user's category list comes back empty —
-- see src/store/useCategoryStore.js. That also self-heals accounts created
-- before this table existed, without needing a retroactive migration here.
