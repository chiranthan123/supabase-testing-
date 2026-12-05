import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  FolderOpen,
  UploadCloud,
  Search,
  RefreshCw,
  Download,
  Eye,
  Pencil,
  Trash2,
  Image as ImageIcon,
  FileText,
  Film,
  Music,
  File as FileIcon,
  Lock,
  Globe,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
  AlertTriangle,
  LogIn,
} from 'lucide-react';
import {
  STORAGE_BUCKETS,
  uploadFileWithMetadata,
  renameFileWithMetadata,
  deleteFileWithMetadata,
  deleteFileFromStorage,
  downloadFileFromStorage,
  formatFileSize,
} from '../services/storageService';
import {
  fetchFileMetadata,
  associateFileWithStudent,
} from '../services/fileMetadataService';
import FilePreviewModal from './FilePreviewModal';

function formatDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function getCategoryIcon(category) {
  switch (category) {
    case 'image':
      return ImageIcon;
    case 'pdf':
      return FileText;
    case 'video':
      return Film;
    case 'audio':
      return Music;
    default:
      return FileIcon;
  }
}

function getCategoryLabel(category) {
  switch (category) {
    case 'image':
      return 'Image';
    case 'pdf':
      return 'PDF';
    case 'video':
      return 'Video';
    case 'audio':
      return 'Audio';
    default:
      return 'File';
  }
}

export default function FileManager({
  isConfigured,
  students = [],
  user = null,
  authInitialized = false,
  onOpenAuth,
  onNotify,
}) {
  const [files, setFiles] = useState([]);
  const [metadataError, setMetadataError] = useState(null);
  const [orphanedFiles, setOrphanedFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  const [uploadBucket, setUploadBucket] = useState('student-images');
  const [uploadStudentId, setUploadStudentId] = useState('');
  const [bucketFilter, setBucketFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [studentFilter, setStudentFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [isDragging, setIsDragging] = useState(false);
  const [uploadQueue, setUploadQueue] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  const [renamingFile, setRenamingFile] = useState(null);
  const [newFileName, setNewFileName] = useState('');
  const [isRenaming, setIsRenaming] = useState(false);

  const [deletingFile, setDeletingFile] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [previewingFile, setPreviewingFile] = useState(null);

  const fileInputRef = useRef(null);

  const loadFiles = useCallback(async ({ showToast = false } = {}) => {
    if (!isConfigured || !authInitialized) return;
    if (!user?.id) {
      setFiles([]);
      setMetadataError(null);
      return;
    }
    setLoading(true);
    setMetadataError(null);
    try {
      const fetched = await fetchFileMetadata({
        bucketFilter,
        categoryFilter: typeFilter,
        studentId: studentFilter,
      });
      setFiles(fetched);
      if (showToast) {
        onNotify({
          type: 'success',
          title: 'Metadata Refreshed',
          message: `Loaded ${fetched.length} file ${fetched.length === 1 ? 'record' : 'records'} from student_files.`,
        });
      }
    } catch (err) {
      const msg = err.message || 'Unable to load file metadata from PostgreSQL.';
      setMetadataError(msg);
      onNotify({
        type: 'error',
        title: 'Metadata Load Error',
        message: msg,
      });
    } finally {
      setLoading(false);
    }
  }, [isConfigured, authInitialized, user?.id, bucketFilter, typeFilter, studentFilter, onNotify]);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  const handleFilesSelected = async (fileList) => {
    const selected = Array.from(fileList || []);
    if (!selected.length) return;

    if (!isConfigured) {
      onNotify({
        type: 'error',
        title: 'Supabase Not Configured',
        message: 'Configure .env.local before uploading files.',
      });
      return;
    }

    const batchId = Date.now();
    const initialItems = selected.map((file, idx) => ({
      id: `${batchId}-${idx}`,
      name: file.name,
      size: file.size,
      bucket: uploadBucket,
      status: 'pending',
      error: null,
    }));

    setUploadQueue(initialItems);
    setIsUploading(true);

    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < selected.length; i += 1) {
      const file = selected[i];
      const itemId = initialItems[i].id;

      setUploadQueue((prev) =>
        prev.map((item) => (item.id === itemId ? { ...item, status: 'uploading' } : item))
      );

      try {
        await uploadFileWithMetadata(uploadBucket, file, uploadStudentId || null);
        successCount += 1;
        setUploadQueue((prev) =>
          prev.map((item) => (item.id === itemId ? { ...item, status: 'done' } : item))
        );
      } catch (err) {
        failCount += 1;
        if (err.orphanInfo) {
          setOrphanedFiles((prev) => [...prev, err.orphanInfo]);
        }
        setUploadQueue((prev) =>
          prev.map((item) =>
            item.id === itemId
              ? { ...item, status: 'error', error: err.message || 'Upload failed' }
              : item
          )
        );
      }
    }

    setIsUploading(false);

    if (successCount > 0) {
      onNotify({
        type: 'success',
        title: 'Upload Complete',
        message: `Uploaded ${successCount} ${successCount === 1 ? 'file' : 'files'} to ${uploadBucket}.`,
      });
      await loadFiles();
    }

    if (failCount > 0) {
      onNotify({
        type: 'error',
        title: 'Upload Blocked or Failed',
        message: `${failCount} ${failCount === 1 ? 'file' : 'files'} failed to upload. Check RLS/auth requirements.`,
      });
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer?.files?.length) {
      handleFilesSelected(e.dataTransfer.files);
    }
  };

  const handleOpenRename = (file) => {
    setRenamingFile(file);
    setNewFileName(file.name);
  };

  const handleConfirmRename = async (e) => {
    e.preventDefault();
    if (!renamingFile) return;
    setIsRenaming(true);
    try {
      const updated = await renameFileWithMetadata(renamingFile, newFileName);
      onNotify({
        type: 'success',
        title: 'File Renamed',
        message: `Renamed to ${updated.original_filename}.`,
      });
      setRenamingFile(null);
      await loadFiles();
    } catch (err) {
      onNotify({
        type: 'error',
        title: 'Rename Failed',
        message: err.message || 'Could not rename file.',
      });
    } finally {
      setIsRenaming(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingFile) return;
    setIsDeleting(true);
    try {
      await deleteFileWithMetadata(deletingFile);
      onNotify({
        type: 'success',
        title: 'File Deleted',
        message: `Removed ${deletingFile.name} from Storage and student_files.`,
      });
      setDeletingFile(null);
      await loadFiles();
    } catch (err) {
      onNotify({
        type: 'error',
        title: 'Delete Failed',
        message: err.message || 'Could not delete file.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDownload = async (file) => {
    try {
      await downloadFileFromStorage(file.bucket, file.path, file.name);
      onNotify({
        type: 'success',
        title: 'Download Started',
        message: `Downloading ${file.name}.`,
      });
    } catch (err) {
      onNotify({
        type: 'error',
        title: 'Download Failed',
        message: err.message || 'Unable to download file.',
      });
    }
  };

  const handleAssociateStudent = async (file, nextStudentId) => {
    try {
      await associateFileWithStudent(file.id, nextStudentId || null);
      onNotify({
        type: 'success',
        title: 'Association Updated',
        message: nextStudentId
          ? `Linked ${file.name} to student.`
          : `Unlinked ${file.name} from student.`,
      });
      await loadFiles();
    } catch (err) {
      onNotify({
        type: 'error',
        title: 'Association Failed',
        message: err.message || 'Could not update student association.',
      });
    }
  };

  const handleCleanupOrphan = async (orphan) => {
    try {
      await deleteFileFromStorage(orphan.bucket, orphan.path);
      setOrphanedFiles((prev) =>
        prev.filter((o) => !(o.bucket === orphan.bucket && o.path === orphan.path))
      );
      onNotify({
        type: 'success',
        title: 'Orphan Cleaned Up',
        message: `Removed orphaned Storage object "${orphan.bucket}/${orphan.path}".`,
      });
    } catch (err) {
      onNotify({
        type: 'error',
        title: 'Cleanup Failed',
        message: err.message || 'Unable to delete orphaned Storage object.',
      });
    }
  };

  const filteredFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return files.filter((file) => {
      if (!q) return true;
      return (
        file.name.toLowerCase().includes(q) ||
        file.student?.full_name?.toLowerCase().includes(q)
      );
    });
  }, [files, searchQuery]);

  const completedUploads = uploadQueue.filter(
    (item) => item.status === 'done' || item.status === 'error'
  ).length;
  const uploadProgressPct = uploadQueue.length
    ? Math.round((completedUploads / uploadQueue.length) * 100)
    : 0;

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1>File Manager</h1>
          <p className="page-subtitle">
            Upload, search, filter, rename, download, and delete files across your Supabase Storage buckets.
          </p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => loadFiles({ showToast: true })}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
            <span>{loading ? 'Refreshing...' : 'Refresh Storage'}</span>
          </button>
        </div>
      </div>

      {authInitialized && !user && (
        <div className="alert alert-warning auth-required-banner" role="status">
          <div>
            <div className="alert-heading">
              <Lock size={16} />
              <strong>Sign In Required for File Storage & Metadata</strong>
            </div>
            <p>
              Private buckets (<code>student-documents</code>, <code>general-files</code>), uploads,
              and <code>student_files</code> metadata are protected by Supabase RLS.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onOpenAuth?.('login')}
          >
            <LogIn size={15} />
            <span>Sign In / Register</span>
          </button>
        </div>
      )}

      {orphanedFiles.length > 0 && (
        <div className="alert alert-error" role="alert">
          <div className="alert-heading">
            <AlertTriangle size={16} />
            <strong>Orphaned Storage Objects Detected</strong>
          </div>
          <p>
            These files uploaded to Storage, but metadata registration and automatic rollback failed:
          </p>
          <ul className="alert-list">
            {orphanedFiles.map((orphan) => (
              <li key={`${orphan.bucket}/${orphan.path}`} className="orphan-item">
                <code>
                  {orphan.bucket}/{orphan.path}
                </code>
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => handleCleanupOrphan(orphan)}
                >
                  Retry Storage Cleanup
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {metadataError && (
        <div className="alert alert-warning" role="status">
          <div className="alert-heading">
            <Lock size={16} />
            <strong>Metadata Table Notice</strong>
          </div>
          <p>{metadataError}</p>
        </div>
      )}

      {/* Upload Section */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2>Upload Files</h2>
            <p className="card-subtitle">
              Select a destination bucket, optionally link a student, and drag & drop or browse files.
            </p>
          </div>
          <div className="upload-header-controls">
            <div className="bucket-selector">
              <label htmlFor="upload-bucket-select">Bucket:</label>
              <select
                id="upload-bucket-select"
                value={uploadBucket}
                onChange={(e) => setUploadBucket(e.target.value)}
                className="filter-select"
                disabled={isUploading}
              >
                {STORAGE_BUCKETS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.id} ({b.visibility})
                  </option>
                ))}
              </select>
            </div>

            <div className="bucket-selector">
              <label htmlFor="upload-student-select">Student:</label>
              <select
                id="upload-student-select"
                value={uploadStudentId}
                onChange={(e) => setUploadStudentId(e.target.value)}
                className="filter-select"
                disabled={isUploading}
              >
                <option value="">Unassigned (General)</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.full_name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="upload-panel">
          <div
            className={`dropzone ${isDragging ? 'dropzone-active' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              setIsDragging(false);
            }}
            onDrop={handleDrop}
            onClick={() => !isUploading && fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && !isUploading) {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden-file-input"
              onChange={(e) => {
                handleFilesSelected(e.target.files);
                e.target.value = '';
              }}
              disabled={isUploading}
            />
            <div className="dropzone-icon">
              <UploadCloud size={28} />
            </div>
            <div className="dropzone-text">
              <strong>Drag & drop files here</strong>, or click to select multiple files
            </div>
            <div className="dropzone-meta">
              Uploading to <code>{uploadBucket}</code> ·{' '}
              {STORAGE_BUCKETS.find((b) => b.id === uploadBucket)?.description}
            </div>
          </div>

          {uploadQueue.length > 0 && (
            <div className="upload-queue">
              <div className="upload-queue-header">
                <span>
                  Upload Progress: {completedUploads} of {uploadQueue.length} ({uploadProgressPct}%)
                </span>
                {!isUploading && (
                  <button
                    type="button"
                    className="btn-link"
                    onClick={() => setUploadQueue([])}
                  >
                    Clear list
                  </button>
                )}
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${uploadProgressPct}%` }}
                />
              </div>
              <div className="upload-queue-items">
                {uploadQueue.map((item) => (
                  <div key={item.id} className="upload-queue-item">
                    <div className="upload-item-info">
                      <span className="upload-item-name">{item.name}</span>
                      <span className="upload-item-size">{formatFileSize(item.size)}</span>
                    </div>
                    <div className="upload-item-status">
                      {item.status === 'pending' && <span className="status-muted">Queued</span>}
                      {item.status === 'uploading' && (
                        <span className="status-uploading">
                          <Loader2 size={14} className="spin" /> Uploading...
                        </span>
                      )}
                      {item.status === 'done' && (
                        <span className="status-done">
                          <CheckCircle2 size={14} /> Uploaded
                        </span>
                      )}
                      {item.status === 'error' && (
                        <span className="status-error" title={item.error}>
                          <AlertCircle size={14} /> {item.error}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* File Browser Table */}
      <section className="card">
        <div className="table-toolbar">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search files by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search files by name"
            />
          </div>

          <div className="toolbar-controls">
            <select
              value={bucketFilter}
              onChange={(e) => setBucketFilter(e.target.value)}
              className="filter-select"
              aria-label="Filter by bucket"
            >
              <option value="all">All Buckets</option>
              {STORAGE_BUCKETS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.id}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="filter-select"
              aria-label="Filter by file type"
            >
              <option value="all">All Types</option>
              <option value="image">Images</option>
              <option value="pdf">PDF Documents</option>
              <option value="video">Videos</option>
              <option value="audio">Audio</option>
              <option value="other">Other Files</option>
            </select>

            <select
              value={studentFilter}
              onChange={(e) => setStudentFilter(e.target.value)}
              className="filter-select"
              aria-label="Filter by student"
            >
              <option value="all">All Students</option>
              <option value="unassigned">Unassigned</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.full_name}
                </option>
              ))}
            </select>

            <span className="record-counter">
              Showing {filteredFiles.length} of {files.length}
            </span>
          </div>
        </div>

        {loading && files.length === 0 ? (
          <div className="table-state">
            <Loader2 size={28} className="spin state-icon" />
            <p>Loading files from Supabase Storage...</p>
          </div>
        ) : filteredFiles.length === 0 ? (
          <div className="table-state">
            <FolderOpen size={32} className="state-icon-muted" />
            <h3>
              {files.length === 0 ? 'No files available' : 'No matching files found'}
            </h3>
            <p>
              {files.length === 0
                ? 'Upload files above (authenticated sign-in required in Phase 7 for protected buckets).'
                : 'Try adjusting your search query, bucket filter, or file type filter.'}
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>File Name</th>
                  <th>Bucket</th>
                  <th>Student</th>
                  <th>Type</th>
                  <th>Size</th>
                  <th>Uploaded</th>
                  <th className="th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredFiles.map((file) => {
                  const CategoryIcon = getCategoryIcon(file.category);
                  const isPublicBucket = file.bucket === 'student-images';
                  return (
                    <tr key={file.id}>
                      <td>
                        <div className="file-name-cell">
                          <CategoryIcon size={17} className="file-type-icon" />
                          <span className="cell-strong" title={file.path}>
                            {file.name}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            isPublicBucket ? 'badge-public' : 'badge-private'
                          }`}
                        >
                          {isPublicBucket ? <Globe size={12} /> : <Lock size={12} />}
                          <span>{file.bucket}</span>
                        </span>
                      </td>
                      <td>
                        <select
                          className="table-inline-select"
                          value={file.studentId || ''}
                          onChange={(e) => handleAssociateStudent(file, e.target.value)}
                          aria-label={`Associate student for ${file.name}`}
                        >
                          <option value="">Unassigned</option>
                          {students.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.full_name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <span className="badge badge-course">
                          {getCategoryLabel(file.category)}
                        </span>
                      </td>
                      <td className="cell-nowrap">{formatFileSize(file.size)}</td>
                      <td className="cell-nowrap">{formatDate(file.createdAt)}</td>
                      <td>
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn-action btn-action-preview"
                            onClick={() => setPreviewingFile(file)}
                            title="Preview file"
                          >
                            <Eye size={14} />
                            <span>Preview</span>
                          </button>
                          <button
                            type="button"
                            className="btn-action"
                            onClick={() => handleDownload(file)}
                            title="Download file"
                          >
                            <Download size={14} />
                            <span>Download</span>
                          </button>
                          <button
                            type="button"
                            className="btn-action btn-action-edit"
                            onClick={() => handleOpenRename(file)}
                            title="Rename file"
                          >
                            <Pencil size={14} />
                            <span>Rename</span>
                          </button>
                          <button
                            type="button"
                            className="btn-action btn-action-delete"
                            onClick={() => setDeletingFile(file)}
                            title="Delete file"
                          >
                            <Trash2 size={14} />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Rename Modal */}
      {renamingFile && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="rename-modal-title">
          <div className="modal-card modal-card-sm">
            <div className="modal-header">
              <div>
                <h2 id="rename-modal-title">Rename File</h2>
                <p className="modal-subtitle">
                  Bucket: <code>{renamingFile.bucket}</code>
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => !isRenaming && setRenamingFile(null)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleConfirmRename} className="modal-body">
              <div className="form-group">
                <label htmlFor="rename-file-input">New File Name</label>
                <input
                  id="rename-file-input"
                  type="text"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  disabled={isRenaming}
                  autoFocus
                />
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setRenamingFile(null)}
                  disabled={isRenaming}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={isRenaming}>
                  {isRenaming ? (
                    <>
                      <Loader2 size={16} className="spin" />
                      <span>Renaming...</span>
                    </>
                  ) : (
                    <span>Save Name</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingFile && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="delete-file-title">
          <div className="modal-card modal-card-sm">
            <div className="modal-header">
              <div className="delete-header-title">
                <div className="delete-icon-badge">
                  <AlertTriangle size={20} />
                </div>
                <h2 id="delete-file-title">Delete File</h2>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => !isDeleting && setDeletingFile(null)}
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <p className="delete-prompt">
                Permanently delete <strong>{deletingFile.name}</strong> from{' '}
                <code>{deletingFile.bucket}</code>?
              </p>
              <p className="delete-warning">
                This removes the file object from Supabase Storage immediately.
              </p>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDeletingFile(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <>
                    <Loader2 size={16} className="spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    <span>Delete File</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      <FilePreviewModal
        file={previewingFile}
        onClose={() => setPreviewingFile(null)}
        onNotify={onNotify}
      />
    </div>
  );
}
