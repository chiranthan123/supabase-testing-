import { supabase, isSupabaseConfigured, supabaseConfigError } from '../lib/supabaseClient';
import {
  insertFileMetadata,
  updateFileMetadata,
  deleteFileMetadata,
} from './fileMetadataService';

export const STORAGE_BUCKETS = [
  {
    id: 'student-images',
    label: 'Student Images',
    visibility: 'public',
    description: 'Public read, authenticated upload/update/delete',
  },
  {
    id: 'student-documents',
    label: 'Student Documents',
    visibility: 'private',
    description: 'Private — authenticated access only',
  },
  {
    id: 'general-files',
    label: 'General Files',
    visibility: 'private',
    description: 'Private — authenticated access only',
  },
];

function ensureClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(supabaseConfigError || 'Supabase client is not initialized.');
  }
  return supabase;
}

export function formatStorageError(error) {
  if (!error) return 'An unknown storage error occurred.';
  const msg = String(error.message || error.error || '');
  const lower = msg.toLowerCase();

  if (
    lower.includes('row-level security') ||
    lower.includes('unauthorized') ||
    lower.includes('permission') ||
    error.statusCode === '403' ||
    error.status === 403
  ) {
    return `Storage permission denied (${msg}). Ensure you are signed in and accessing your own auth.uid() folder.`;
  }
  if (lower.includes('bucket not found')) {
    return 'Storage bucket not found. Verify the bucket exists in your Supabase project.';
  }
  if (lower.includes('already exists') || error.statusCode === '409') {
    return 'A file with that name already exists in this bucket.';
  }
  return msg || 'Supabase Storage request failed.';
}

export function detectFileCategory(mimeType = '', fileName = '') {
  const mime = (mimeType || '').toLowerCase();
  const ext = (fileName.split('.').pop() || '').toLowerCase();

  if (mime.startsWith('image/') || ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp'].includes(ext)) {
    return 'image';
  }
  if (mime === 'application/pdf' || ext === 'pdf') {
    return 'pdf';
  }
  if (mime.startsWith('video/') || ['mp4', 'webm', 'mov', 'avi', 'mkv'].includes(ext)) {
    return 'video';
  }
  if (mime.startsWith('audio/') || ['mp3', 'wav', 'ogg', 'm4a', 'flac'].includes(ext)) {
    return 'audio';
  }
  return 'other';
}

export function formatFileSize(bytes) {
  if (bytes === null || bytes === undefined || Number.isNaN(Number(bytes))) return '—';
  const size = Number(bytes);
  if (size === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const idx = Math.min(Math.floor(Math.log(size) / Math.log(1024)), units.length - 1);
  const value = size / Math.pow(1024, idx);
  return `${value < 10 && idx > 0 ? value.toFixed(1) : Math.round(value)} ${units[idx]}`;
}

function sanitizeFileName(name) {
  return name
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-zA-Z0-9._-]/g, '');
}

async function requireAuthenticatedUserId() {
  const client = ensureClient();
  const { data, error } = await client.auth.getUser();
  if (error || !data?.user?.id) {
    throw new Error('Authentication required. Please sign in to access or modify your files.');
  }
  return data.user.id;
}

function assertUserOwnedPath(filePath, userId) {
  if (!filePath || !filePath.startsWith(`${userId}/`)) {
    throw new Error('Access denied: file path must be inside your own user folder.');
  }
}

export async function listBucketFiles(bucketName) {
  const client = ensureClient();
  const userId = await requireAuthenticatedUserId();
  const { data, error } = await client.storage.from(bucketName).list(userId, {
    limit: 100,
    offset: 0,
    sortBy: { column: 'created_at', order: 'desc' },
  });

  if (error) {
    throw new Error(formatStorageError(error));
  }

  return (data || [])
    .filter((item) => item.name && item.name !== '.emptyFolderPlaceholder' && item.id !== null)
    .map((item) => {
      const mimeType = item.metadata?.mimetype || '';
      const fullPath = `${userId}/${item.name}`;
      return {
        id: item.id || `${bucketName}/${fullPath}`,
        name: item.name,
        path: fullPath,
        bucket: bucketName,
        size: item.metadata?.size ?? null,
        mimeType,
        category: detectFileCategory(mimeType, item.name),
        createdAt: item.created_at || item.updated_at || null,
        updatedAt: item.updated_at || item.created_at || null,
      };
    });
}

export async function listAllFiles(bucketFilter = 'all') {
  const targetBuckets =
    bucketFilter === 'all'
      ? STORAGE_BUCKETS.map((b) => b.id)
      : [bucketFilter];

  const results = await Promise.allSettled(
    targetBuckets.map((bucket) => listBucketFiles(bucket))
  );

  const files = [];
  const errors = [];

  results.forEach((result, index) => {
    const bucketId = targetBuckets[index];
    if (result.status === 'fulfilled') {
      files.push(...result.value);
    } else {
      errors.push({
        bucket: bucketId,
        message: result.reason?.message || `Unable to list files in ${bucketId}.`,
      });
    }
  });

  files.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  return { files, errors };
}

export async function uploadFileToStorage(bucketName, file) {
  const client = ensureClient();
  const userId = await requireAuthenticatedUserId();
  const cleanName = sanitizeFileName(file.name) || `file-${Date.now()}`;
  const storagePath = `${userId}/${Date.now()}-${cleanName}`;

  const { data, error } = await client.storage
    .from(bucketName)
    .upload(storagePath, file, {
      contentType: file.type || undefined,
      upsert: false,
    });

  if (error) {
    throw new Error(formatStorageError(error));
  }

  return {
    path: data?.path || storagePath,
    bucket: bucketName,
    name: cleanName,
    originalFilename: file.name,
    size: file.size,
    mimeType: file.type || '',
    category: detectFileCategory(file.type || '', file.name),
  };
}

/**
 * Coordinates Storage upload + PostgreSQL metadata registration.
 * If metadata insertion fails after a successful Storage upload,
 * attempts a compensating delete in Storage and reports the exact outcome.
 */
export async function uploadFileWithMetadata(bucketName, file, studentId = null) {
  const uploaded = await uploadFileToStorage(bucketName, file);

  try {
    const metadata = await insertFileMetadata({
      student_id: studentId || null,
      bucket_name: uploaded.bucket,
      file_path: uploaded.path,
      original_filename: uploaded.originalFilename,
      mime_type: uploaded.mimeType,
      file_size: uploaded.size,
      file_category: uploaded.category,
    });
    return { uploaded, metadata };
  } catch (dbError) {
    let rollbackMessage = '';
    let orphanInfo = null;
    try {
      await deleteFileFromStorage(uploaded.bucket, uploaded.path);
      rollbackMessage =
        'The uploaded Storage object was automatically rolled back to prevent an orphan file.';
    } catch (rollbackError) {
      orphanInfo = { bucket: uploaded.bucket, path: uploaded.path };
      rollbackMessage = `Automatic rollback also failed (${rollbackError.message}). Orphaned Storage object remains at "${uploaded.bucket}/${uploaded.path}".`;
    }

    const combinedError = new Error(
      `File uploaded to Storage, but saving metadata to PostgreSQL failed: ${dbError.message} ${rollbackMessage}`
    );
    if (orphanInfo) {
      combinedError.orphanInfo = orphanInfo;
    }
    throw combinedError;
  }
}

export async function renameFileWithMetadata(fileRecord, newDisplayName) {
  const trimmed = newDisplayName.trim();
  if (!trimmed) {
    throw new Error('File name cannot be empty.');
  }

  const newPath = await renameFileInStorage(fileRecord.bucket, fileRecord.path, trimmed);

  try {
    const updated = await updateFileMetadata(fileRecord.id, {
      file_path: newPath,
      original_filename: trimmed,
    });
    return updated;
  } catch (dbError) {
    let rollbackNote = '';
    try {
      await supabase.storage.from(fileRecord.bucket).move(newPath, fileRecord.path);
      rollbackNote = 'Storage path was rolled back to match PostgreSQL.';
    } catch (rollbackError) {
      rollbackNote = `Storage rollback failed (${rollbackError.message}). Storage is at "${newPath}" while metadata still references "${fileRecord.path}".`;
    }
    throw new Error(
      `Storage rename succeeded, but updating PostgreSQL metadata failed: ${dbError.message} ${rollbackNote}`
    );
  }
}

export async function deleteFileWithMetadata(fileRecord) {
  await deleteFileFromStorage(fileRecord.bucket, fileRecord.path);

  try {
    await deleteFileMetadata(fileRecord.id);
    return true;
  } catch (dbError) {
    throw new Error(
      `File deleted from Storage, but deleting its PostgreSQL metadata row (id: ${fileRecord.id}) failed: ${dbError.message}`
    );
  }
}

export async function renameFileInStorage(bucketName, oldPath, newName) {
  const client = ensureClient();
  const userId = await requireAuthenticatedUserId();
  assertUserOwnedPath(oldPath, userId);

  const trimmed = newName.trim();
  if (!trimmed) {
    throw new Error('File name cannot be empty.');
  }

  const oldExt = oldPath.includes('.') ? oldPath.slice(oldPath.lastIndexOf('.')) : '';
  const sanitized = sanitizeFileName(trimmed);
  if (!sanitized) {
    throw new Error('Please enter a valid file name using letters, numbers, dots, or hyphens.');
  }

  const finalName =
    oldExt && !sanitized.includes('.') ? `${sanitized}${oldExt}` : sanitized;

  const newPath = `${userId}/${finalName}`;

  if (newPath === oldPath) {
    return newPath;
  }

  const { error } = await client.storage.from(bucketName).move(oldPath, newPath);
  if (error) {
    throw new Error(formatStorageError(error));
  }

  return newPath;
}

export async function deleteFileFromStorage(bucketName, filePath) {
  const client = ensureClient();
  const userId = await requireAuthenticatedUserId();
  assertUserOwnedPath(filePath, userId);

  const { error } = await client.storage.from(bucketName).remove([filePath]);
  if (error) {
    throw new Error(formatStorageError(error));
  }
  return true;
}

export async function downloadFileFromStorage(bucketName, filePath, downloadName) {
  const client = ensureClient();
  const bucketConfig = STORAGE_BUCKETS.find((b) => b.id === bucketName);
  if (bucketConfig?.visibility !== 'public') {
    const userId = await requireAuthenticatedUserId();
    assertUserOwnedPath(filePath, userId);
  }

  const { data, error } = await client.storage.from(bucketName).download(filePath);
  if (error) {
    throw new Error(formatStorageError(error));
  }

  const blobUrl = URL.createObjectURL(data);
  const anchor = document.createElement('a');
  anchor.href = blobUrl;
  anchor.download = downloadName || filePath.split('/').pop() || 'download';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}

export async function getFileAccessUrl(bucketName, filePath, expiresInSeconds = 300) {
  const client = ensureClient();
  const bucketConfig = STORAGE_BUCKETS.find((b) => b.id === bucketName);
  const isPublic = bucketConfig?.visibility === 'public';

  if (isPublic) {
    const { data } = client.storage.from(bucketName).getPublicUrl(filePath);
    if (!data?.publicUrl) {
      throw new Error('Could not resolve public URL for this file.');
    }
    return {
      url: data.publicUrl,
      isSigned: false,
      expiresIn: null,
    };
  }

  const userId = await requireAuthenticatedUserId();
  assertUserOwnedPath(filePath, userId);

  const { data, error } = await client.storage
    .from(bucketName)
    .createSignedUrl(filePath, expiresInSeconds);

  if (error) {
    throw new Error(formatStorageError(error));
  }
  if (!data?.signedUrl) {
    throw new Error('Could not generate a temporary signed URL for this private file.');
  }

  return {
    url: data.signedUrl,
    isSigned: true,
    expiresIn: expiresInSeconds,
  };
}
