-- StudentDB Supabase PostgreSQL Schema
-- Run this SQL in your Supabase Project -> SQL Editor

-- 1. Create the students table
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  age integer not null check (age >= 15 and age <= 120),
  course text not null,
  phone text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Enforce case-insensitive unique email addresses
create unique index if not exists students_email_lower_unique_idx
  on public.students (lower(email));

-- 3. Automatically update updated_at on row modification
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_students_updated_at on public.students;
create trigger set_students_updated_at
  before update on public.students
  for each row
  execute function public.handle_updated_at();

-- 4. Enable Row Level Security (RLS)
alter table public.students enable row level security;

-- 5. Demo policies allowing CRUD via the Supabase anon/publishable key
-- Note: For a production app with user accounts, restrict these policies
-- to authenticated users (e.g., auth.uid() is not null).
drop policy if exists "Allow public read access" on public.students;
create policy "Allow public read access"
  on public.students
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public insert access" on public.students;
create policy "Allow public insert access"
  on public.students
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow public update access" on public.students;
create policy "Allow public update access"
  on public.students
  for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Allow public delete access" on public.students;
create policy "Allow public delete access"
  on public.students
  for delete
  to anon, authenticated
  using (true);
