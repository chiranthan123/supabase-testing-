-- Phase 6: Per-User Storage RLS Isolation
-- Enforces folder-level ownership: auth.uid()/filename
--
-- Target buckets:
--   1. student-images     (public read; authenticated insert/update/delete only inside auth.uid()/)
--   2. student-documents  (private; authenticated select/insert/update/delete only inside auth.uid()/)
--   3. general-files      (private; authenticated select/insert/update/delete only inside auth.uid()/)

-- ============================================================================
-- 1. student-images (Public Read, User-Folder Authenticated Write/Update/Delete)
-- ============================================================================
drop policy if exists "student_images_public_select" on storage.objects;
create policy "student_images_public_select"
  on storage.objects
  for select
  to public
  using (bucket_id = 'student-images');

drop policy if exists "student_images_authenticated_insert" on storage.objects;
create policy "student_images_authenticated_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'student-images'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "student_images_authenticated_update" on storage.objects;
create policy "student_images_authenticated_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'student-images'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'student-images'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "student_images_authenticated_delete" on storage.objects;
create policy "student_images_authenticated_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'student-images'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ============================================================================
-- 2. student-documents (Private: User-Folder Authenticated Access Only)
-- ============================================================================
drop policy if exists "student_documents_authenticated_select" on storage.objects;
create policy "student_documents_authenticated_select"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'student-documents'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "student_documents_authenticated_insert" on storage.objects;
create policy "student_documents_authenticated_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'student-documents'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "student_documents_authenticated_update" on storage.objects;
create policy "student_documents_authenticated_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'student-documents'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'student-documents'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "student_documents_authenticated_delete" on storage.objects;
create policy "student_documents_authenticated_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'student-documents'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ============================================================================
-- 3. general-files (Private: User-Folder Authenticated Access Only)
-- ============================================================================
drop policy if exists "general_files_authenticated_select" on storage.objects;
create policy "general_files_authenticated_select"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'general-files'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "general_files_authenticated_insert" on storage.objects;
create policy "general_files_authenticated_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'general-files'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "general_files_authenticated_update" on storage.objects;
create policy "general_files_authenticated_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'general-files'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'general-files'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "general_files_authenticated_delete" on storage.objects;
create policy "general_files_authenticated_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'general-files'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );
