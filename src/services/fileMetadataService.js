import { supabase, isSupabaseConfigured, supabaseConfigError } from '../lib/supabaseClient';

const TABLE_NAME = 'student_files';

function ensureClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(supabaseConfigError || 'Supabase client is not initialized.');
  }
  return supabase;
}

/**
 * Verifies an active Supabase Auth session and returns the authenticated user.
 * Calls both getSession() and getUser() so we never run metadata queries without a valid JWT.
 */
async function requireAuthenticatedUser() {
  const client = ensureClient();

  const { data: sessionData, error: sessionError } = await client.auth.getSession();
  if (sessionError) {
    throw new Error(`Auth session check failed: ${sessionError.message}`);
  }
  if (!sessionData?.session) {
    throw new Error('No active Supabase Auth session. Please sign in to access file metadata.');
  }

  const { data: userData, error: userError } = await client.auth.getUser();
  if (userError || !userData?.user?.id) {
    throw new Error(
      userError?.message
        ? `Authenticated user verification failed: ${userError.message}`
        : 'Authenticated user UUID is unavailable. Please sign in again.'
    );
  }

  return userData.user;
}

export function formatMetadataError(error) {
  if (!error) return 'An unknown database metadata error occurred.';

  const code = error.code ? `[${error.code}] ` : '';
  const rawMessage = error.message || 'Database metadata operation failed.';
  const hint = error.hint ? ` Hint: ${error.hint}` : '';

  if (error.code === '42P01' || error.code === 'PGRST205') {
    return `${code}The "student_files" table does not exist yet (${rawMessage}). Run supabase/migrations/20261205000002_student_files.sql in Supabase SQL Editor.`;
  }
  if (error.code === '42501') {
    return `${code}${rawMessage}.${hint}`;
  }
  if (error.code === '23505') {
    return `${code}A metadata record for this bucket and file path already exists (${rawMessage}).`;
  }
  if (error.code === '23503') {
    return `${code}Foreign key violation: ${rawMessage}.`;
  }
  return `${code}${rawMessage}${hint}`;
}

export async function fetchFileMetadata({
  bucketFilter = 'all',
  categoryFilter = 'all',
  studentId = 'all',
} = {}) {
  const client = ensureClient();
  const user = await requireAuthenticatedUser();

  let query = client
    .from(TABLE_NAME)
    .select('*, students(id, full_name, email)')
    .eq('uploaded_by', user.id)
    .order('created_at', { ascending: false });

  if (bucketFilter && bucketFilter !== 'all') {
    query = query.eq('bucket_name', bucketFilter);
  }
  if (categoryFilter && categoryFilter !== 'all') {
    query = query.eq('file_category', categoryFilter);
  }
  if (studentId === 'unassigned') {
    query = query.is('student_id', null);
  } else if (studentId && studentId !== 'all') {
    query = query.eq('student_id', studentId);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(formatMetadataError(error));
  }

  return (data || []).map((row) => ({
    id: row.id,
    studentId: row.student_id,
    student: row.students || null,
    bucket: row.bucket_name,
    path: row.file_path,
    name: row.original_filename,
    mimeType: row.mime_type || '',
    size: row.file_size,
    category: row.file_category,
    uploadedBy: row.uploaded_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

export async function insertFileMetadata(record) {
  const client = ensureClient();
  const user = await requireAuthenticatedUser();

  const payload = {
    student_id: record.student_id || null,
    bucket_name: record.bucket_name,
    file_path: record.file_path,
    original_filename: record.original_filename,
    mime_type: record.mime_type || '',
    file_size: record.file_size ?? 0,
    file_category: record.file_category || 'other',
    uploaded_by: user.id,
  };

  const { data, error } = await client
    .from(TABLE_NAME)
    .insert([payload])
    .select('*, students(id, full_name, email)')
    .single();

  if (error) {
    throw new Error(formatMetadataError(error));
  }
  return data;
}

export async function updateFileMetadata(id, updates) {
  const client = ensureClient();
  const user = await requireAuthenticatedUser();

  const { data, error } = await client
    .from(TABLE_NAME)
    .update(updates)
    .eq('id', id)
    .eq('uploaded_by', user.id)
    .select('*, students(id, full_name, email)')
    .single();

  if (error) {
    throw new Error(formatMetadataError(error));
  }
  return data;
}

export async function associateFileWithStudent(fileId, studentId) {
  return updateFileMetadata(fileId, { student_id: studentId || null });
}

export async function deleteFileMetadata(id) {
  const client = ensureClient();
  const user = await requireAuthenticatedUser();

  const { error } = await client
    .from(TABLE_NAME)
    .delete()
    .eq('id', id)
    .eq('uploaded_by', user.id);

  if (error) {
    throw new Error(formatMetadataError(error));
  }
  return true;
}
