import { AlertTriangle, Trash2, Loader2, X } from 'lucide-react';

export default function DeleteConfirmModal({ student, deleting, onCancel, onConfirm }) {
  if (!student) return null;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
      <div className="modal-card modal-card-sm">
        <div className="modal-header">
          <div className="delete-header-title">
            <div className="delete-icon-badge">
              <AlertTriangle size={20} />
            </div>
            <h2 id="delete-modal-title">Delete Student Record</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Close dialog"
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <p className="delete-prompt">
            Are you sure you want to permanently delete <strong>{student.full_name}</strong> (
            <code>{student.email}</code>) from Supabase?
          </p>
          <p className="delete-warning">
            This action cannot be undone and will remove the row from PostgreSQL immediately.
          </p>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={deleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? (
              <>
                <Loader2 size={16} className="spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <Trash2 size={16} />
                <span>Delete Student</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
