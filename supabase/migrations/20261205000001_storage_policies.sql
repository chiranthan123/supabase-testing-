-- Phase 2: Supabase Storage RLS Policies
-- Target buckets (must already exist):
--   1. student-images     (public read; authenticated insert/update/delete)
--   2. student-documents  (private; authenticated select/insert/update/delete only)
--   3. general-files      (private; authenticated select/insert/update/delete only)
--
-- Note: This migration does NOT create buckets and does NOT modify public.students policies.

-- ============================================================================
-- 1. student-images (Public Read, Authenticated Write/Update/Delete)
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
  with check (bucket_id = 'student-images');

drop policy if exists "student_images_authenticated_update" on storage.objects;
create policy "student_images_authenticated_update"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'student-images')
  with check (bucket_id = 'student-images');

drop policy if exists "student_images_authenticated_delete" on storage.objects;
create policy "student_images_authenticated_delete"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'student-images');

-- ============================================================================
-- 2. student-documents (Private: Authenticated Access Only)
-- ============================================================================
drop policy if exists "student_documents_authenticated_select" on storage.objects;
create policy "student_documents_authenticated_select"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'student-documents');

drop policy if exists "student_documents_authenticated_insert" on storage.objects;
create policy "student_documents_authenticated_insert"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'student-documents');

drop policy if exists "student_documents_authenticated_update" on storage.objects;
create policy "student_documents_authenticated_update"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'student-documents')
  with check (bucket_id = 'student-documents');

drop policy if exists "student_documents_authenticated_delete" on storage.objects;
create policy "student_documents_authenticated_delete"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'student-documents');

-- ============================================================================
-- 3. general-files (Private: Authenticated Access Only)
-- ============================================================================
drop policy if exists "general_files_authenticated_select" on storage.objects;
create policy "general_files_authenticated_select"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'general-files');

drop policy if exists "general_files_authenticated_insert" on storage.objects;
create policy "general_files_authenticated_insert"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'general-files');

drop policy if exists "general_files_authenticated_update" on storage.objects;
create policy "general_files_authenticated_update"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'general-files')
  with check (bucket_id = 'general-files');

drop policy if exists "general_files_authenticated_delete" on storage.objects;
create policy "general_files_authenticated_delete"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'general-files');
