-- Phase 5: PostgreSQL File Metadata Table (public.student_files)
-- Stores file metadata in PostgreSQL while binary objects remain in Supabase Storage.
-- Does not store file contents or signed URLs.

-- 1. Create public.student_files table
create table if not exists public.student_files (
  id uuid primary key default gen_random_uuid(),
  student_id uuid null references public.students(id) on delete set null,
  bucket_name text not null check (bucket_name in ('student-images', 'student-documents', 'general-files')),
  file_path text not null check (
    length(trim(file_path)) > 0
    and file_path not like '/%'
    and file_path not like '%..%'
  ),
  original_filename text not null check (length(trim(original_filename)) > 0),
  mime_type text not null default '',
  file_size bigint not null default 0 check (file_size >= 0),
  file_category text not null check (file_category in ('image', 'pdf', 'video', 'audio', 'other')),
  uploaded_by uuid null default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint student_files_bucket_path_unique unique (bucket_name, file_path)
);

-- 2. Indexes for common query patterns
create index if not exists student_files_student_id_idx
  on public.student_files (student_id);

create index if not exists student_files_bucket_name_idx
  on public.student_files (bucket_name);

create index if not exists student_files_uploaded_by_idx
  on public.student_files (uploaded_by);

create index if not exists student_files_created_at_idx
  on public.student_files (created_at desc);

-- 3. Dedicated updated_at trigger function (preserves existing public.handle_updated_at on students)
create or replace function public.handle_student_files_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_student_files_updated_at on public.student_files;
create trigger set_student_files_updated_at
  before update on public.student_files
  for each row
  execute function public.handle_student_files_updated_at();

-- 4. Prevent users from changing immutable ownership/bucket fields on UPDATE,
--    while permitting the automatic FK ON DELETE SET NULL transition when auth.uid() is NULL.
create or replace function public.prevent_student_files_immutable_changes()
returns trigger
language plpgsql
as $$
begin
  if new.uploaded_by is distinct from old.uploaded_by then
    if not (new.uploaded_by is null and auth.uid() is null) then
      raise exception 'uploaded_by cannot be modified after insert';
    end if;
  end if;

  if new.bucket_name is distinct from old.bucket_name then
    raise exception 'bucket_name cannot be modified after insert';
  end if;

  return new;
end;
$$;

drop trigger if exists guard_student_files_immutable_columns on public.student_files;
create trigger guard_student_files_immutable_columns
  before update on public.student_files
  for each row
  execute function public.prevent_student_files_immutable_changes();

-- 5. Enable Row Level Security (RLS)
alter table public.student_files enable row level security;

-- 6. RLS Policies (All metadata access is authenticated-only and scoped to uploader)
drop policy if exists "student_files_public_images_select" on public.student_files;
drop policy if exists "student_files_authenticated_private_select" on public.student_files;
drop policy if exists "student_files_authenticated_select" on public.student_files;
create policy "student_files_authenticated_select"
  on public.student_files
  for select
  to authenticated
  using (
    auth.uid() is not null
    and uploaded_by = auth.uid()
  );

-- Authenticated users can insert metadata rows owned by themselves,
-- with student_id restricted to NULL until Phase 6 student-association authorization.
drop policy if exists "student_files_authenticated_insert" on public.student_files;
create policy "student_files_authenticated_insert"
  on public.student_files
  for insert
  to authenticated
  with check (
    auth.uid() is not null
    and uploaded_by = auth.uid()
    and student_id is null
  );

-- Authenticated users can update metadata rows they own (e.g., renaming files),
-- while keeping student_id restricted to NULL until Phase 6 authorization is added.
drop policy if exists "student_files_authenticated_update" on public.student_files;
create policy "student_files_authenticated_update"
  on public.student_files
  for update
  to authenticated
  using (
    auth.uid() is not null
    and uploaded_by = auth.uid()
    and student_id is null
  )
  with check (
    auth.uid() is not null
    and uploaded_by = auth.uid()
    and student_id is null
  );

-- Authenticated users can delete metadata rows they own.
drop policy if exists "student_files_authenticated_delete" on public.student_files;
create policy "student_files_authenticated_delete"
  on public.student_files
  for delete
  to authenticated
  using (
    auth.uid() is not null
    and uploaded_by = auth.uid()
  );
