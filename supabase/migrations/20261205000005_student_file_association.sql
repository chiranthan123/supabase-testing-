-- Phase 6 Fix: Student File Association Authorization (Shared-Demo Scope)
-- Replaces the temporary `student_id IS NULL` restriction from 20261205000002_student_files.sql
-- so authenticated users can associate their own uploaded files with existing public.students rows.
--
-- IMPORTANT — TEMPORARY SHARED-DEMO AUTHORIZATION:
-- public.students currently uses shared authenticated demo policies without an owner_id or
-- role system. Therefore, this migration authorizes any authenticated user to link their own
-- uploaded files (uploaded_by = auth.uid()) to any existing row in public.students.
-- For production multi-user deployments, replace the EXISTS check below with role/ownership
-- verification (e.g., admin/teacher role or student record ownership).

-- 1. Update INSERT policy on public.student_files
drop policy if exists "student_files_authenticated_insert" on public.student_files;
create policy "student_files_authenticated_insert"
  on public.student_files
  for insert
  to authenticated
  with check (
    auth.uid() is not null
    and uploaded_by = auth.uid()
    and (
      student_id is null
      or exists (
        select 1
        from public.students s
        where s.id = student_id
      )
    )
  );

-- 2. Update UPDATE policy on public.student_files
-- Preserves uploader ownership (uploaded_by = auth.uid()) in both USING and WITH CHECK,
-- allows renaming files and toggling student_id between NULL (Unassigned) and an existing student.
drop policy if exists "student_files_authenticated_update" on public.student_files;
create policy "student_files_authenticated_update"
  on public.student_files
  for update
  to authenticated
  using (
    auth.uid() is not null
    and uploaded_by = auth.uid()
  )
  with check (
    auth.uid() is not null
    and uploaded_by = auth.uid()
    and (
      student_id is null
      or exists (
        select 1
        from public.students s
        where s.id = student_id
      )
    )
  );
