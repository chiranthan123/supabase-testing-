import { useState, useEffect, useCallback } from 'react';
import {
  X,
  Download,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  Loader2,
  AlertCircle,
  File as FileIcon,
  Music,
  Lock,
  Globe,
} from 'lucide-react';
import {
  getFileAccessUrl,
  downloadFileFromStorage,
  formatFileSize,
} from '../services/storageService';

export default function FilePreviewModal({ file, onClose, onNotify }) {
  const [accessInfo, setAccessInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [zoomed, setZoomed] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const loadAccessUrl = useCallback(async () => {
    if (!file) return;
    if (file.category === 'other') {
      setAccessInfo(null);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await getFileAccessUrl(file.bucket, file.path, 300);
      setAccessInfo(result);
    } catch (err) {
      setAccessInfo(null);
      setError(err.message || 'Unable to generate preview URL.');
    } finally {
      setLoading(false);
    }
  }, [file]);

  useEffect(() => {
    setZoomed(false);
    loadAccessUrl();
  }, [loadAccessUrl]);

  if (!file) return null;

  const isPublic = file.bucket === 'student-images';

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadFileFromStorage(file.bucket, file.path, file.name);
      onNotify?.({
        type: 'success',
        title: 'Download Started',
        message: `Downloading ${file.name}.`,
      });
    } catch (err) {
      onNotify?.({
        type: 'error',
        title: 'Download Failed',
        message: err.message || 'Unable to download file.',
      });
    } finally {
      setDownloading(false);
    }
  };

  const handleMediaError = () => {
    setError(
      accessInfo?.isSigned
        ? 'The temporary signed URL may have expired or the file is unavailable. Click "Refresh URL" to generate a new one.'
        : 'Unable to load this file for preview. It may be missing or restricted.'
    );
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
    >
      <div className="modal-card modal-card-preview">
        <div className="modal-header">
          <div className="preview-header-info">
            <h2 id="preview-modal-title" title={file.name}>
              {file.name}
            </h2>
            <div className="preview-meta-row">
              <span className={`badge ${isPublic ? 'badge-public' : 'badge-private'}`}>
                {isPublic ? <Globe size={12} /> : <Lock size={12} />}
                <span>{file.bucket}</span>
              </span>
              <span className="preview-meta-item">{formatFileSize(file.size)}</span>
              <span className="preview-meta-item">
                {file.mimeType || file.category.toUpperCase()}
              </span>
              {accessInfo?.isSigned && (
                <span className="preview-signed-tag">Signed URL (5m)</span>
              )}
            </div>
          </div>

          <div className="preview-header-actions">
            {file.category === 'image' && accessInfo?.url && !error && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setZoomed((prev) => !prev)}
                title={zoomed ? 'Fit to screen' : 'Zoom in'}
              >
                {zoomed ? <ZoomOut size={15} /> : <ZoomIn size={15} />}
                <span>{zoomed ? 'Fit' : 'Zoom'}</span>
              </button>
            )}

            {!isPublic && file.category !== 'other' && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={loadAccessUrl}
                disabled={loading}
                title="Generate a fresh signed URL"
              >
                <RefreshCw size={15} className={loading ? 'spin' : ''} />
                <span>Refresh URL</span>
              </button>
            )}

            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleDownload}
              disabled={downloading}
            >
              {downloading ? (
                <Loader2 size={15} className="spin" />
              ) : (
                <Download size={15} />
              )}
              <span>Download</span>
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label="Close preview"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="preview-body">
          {loading ? (
            <div className="preview-state">
              <Loader2 size={28} className="spin state-icon" />
              <p>
                {isPublic
                  ? 'Loading file preview...'
                  : 'Generating temporary signed URL...'}
              </p>
            </div>
          ) : error ? (
            <div className="preview-state">
              <AlertCircle size={32} className="preview-error-icon" />
              <h3>Preview Unavailable</h3>
              <p className="preview-error-text">{error}</p>
              <div className="preview-fallback-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={loadAccessUrl}
                >
                  <RefreshCw size={15} />
                  <span>Retry / Refresh URL</span>
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleDownload}
                  disabled={downloading}
                >
                  <Download size={15} />
                  <span>Download File</span>
                </button>
              </div>
            </div>
          ) : file.category === 'image' && accessInfo?.url ? (
            <div className={`preview-image-stage ${zoomed ? 'zoomed' : ''}`}>
              <img
                src={accessInfo.url}
                alt={file.name}
                className={`preview-image ${zoomed ? 'preview-image-zoomed' : ''}`}
                onError={handleMediaError}
              />
            </div>
          ) : file.category === 'pdf' && accessInfo?.url ? (
            <div className="preview-pdf-wrapper">
              <iframe
                title={`PDF preview: ${file.name}`}
                src={accessInfo.url}
                className="preview-pdf-frame"
              />
              <div className="preview-pdf-fallback">
                <span>If the PDF does not render in your browser, use the Download button above.</span>
              </div>
            </div>
          ) : file.category === 'video' && accessInfo?.url ? (
            <div className="preview-media-stage">
              <video
                controls
                className="preview-video"
                src={accessInfo.url}
                onError={handleMediaError}
              >
                Your browser does not support HTML5 video playback.
              </video>
            </div>
          ) : file.category === 'audio' && accessInfo?.url ? (
            <div className="preview-audio-card">
              <div className="preview-audio-icon">
                <Music size={32} />
              </div>
              <div className="preview-audio-name">{file.name}</div>
              <div className="preview-audio-meta">
                {formatFileSize(file.size)} · {file.mimeType || 'Audio'}
              </div>
              <audio
                controls
                className="preview-audio"
                src={accessInfo.url}
                onError={handleMediaError}
              >
                Your browser does not support HTML5 audio playback.
              </audio>
            </div>
          ) : (
            <div className="preview-state">
              <FileIcon size={36} className="state-icon-muted" />
              <h3>Preview Not Supported for This File Type</h3>
              <p className="preview-error-text">
                <strong>{file.name}</strong> ({formatFileSize(file.size)},{' '}
                {file.mimeType || 'unknown type'}) cannot be previewed inline.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleDownload}
                disabled={downloading}
              >
                <Download size={15} />
                <span>Download File</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
