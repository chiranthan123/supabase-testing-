import { useState, useEffect } from 'react';
import { X, Save, Loader2 } from 'lucide-react';
import {
  COURSE_OPTIONS,
  updateStudent,
  validateStudentInput,
} from '../services/studentService';

export default function EditStudentModal({ student, onClose, onSaved, onNotify }) {
  const isPresetCourse = student ? COURSE_OPTIONS.includes(student.course) : true;

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    age: '',
    course: '',
    phone: '',
  });
  const [customCourse, setCustomCourse] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (student) {
      const preset = COURSE_OPTIONS.includes(student.course);
      setForm({
        full_name: student.full_name || '',
        email: student.email || '',
        age: String(student.age ?? ''),
        course: preset ? student.course : '__custom__',
        phone: student.phone || '',
      });
      setCustomCourse(preset ? '' : student.course || '');
      setErrors({});
    }
  }, [student]);

  if (!student) return null;

  const effectiveCourse = form.course === '__custom__' ? customCourse : form.course;

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      course: effectiveCourse,
    };

    const validation = validateStudentInput(payload);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setSaving(true);
    try {
      const updated = await updateStudent(student.id, payload);
      onNotify({
        type: 'success',
        title: 'Record Updated',
        message: `${updated.full_name}'s details were saved to Supabase.`,
      });
      await onSaved();
      onClose();
    } catch (err) {
      const message = err.message || 'Failed to update student record.';
      if (message.toLowerCase().includes('email')) {
        setErrors((prev) => ({ ...prev, email: message }));
      }
      onNotify({
        type: 'error',
        title: 'Update Failed',
        message,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="edit-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 id="edit-modal-title">Edit Student Record</h2>
            <p className="modal-subtitle">
              UUID: <code>{student.id}</code>
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="modal-body">
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="edit-full-name">
                Full Name <span className="required">*</span>
              </label>
              <input
                id="edit-full-name"
                type="text"
                value={form.full_name}
                onChange={handleChange('full_name')}
                className={errors.full_name ? 'input-error' : ''}
                disabled={saving}
              />
              {errors.full_name && <span className="field-error">{errors.full_name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="edit-email">
                Email Address <span className="required">*</span>
              </label>
              <input
                id="edit-email"
                type="email"
                value={form.email}
                onChange={handleChange('email')}
                className={errors.email ? 'input-error' : ''}
                disabled={saving}
              />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="edit-age">
                Age <span className="required">*</span>
              </label>
              <input
                id="edit-age"
                type="number"
                min={15}
                max={120}
                value={form.age}
                onChange={handleChange('age')}
                className={errors.age ? 'input-error' : ''}
                disabled={saving}
              />
              {errors.age && <span className="field-error">{errors.age}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="edit-phone">
                Phone Number <span className="required">*</span>
              </label>
              <input
                id="edit-phone"
                type="tel"
                value={form.phone}
                onChange={handleChange('phone')}
                className={errors.phone ? 'input-error' : ''}
                disabled={saving}
              />
              {errors.phone && <span className="field-error">{errors.phone}</span>}
            </div>

            <div className="form-group form-group-full">
              <label htmlFor="edit-course">
                Course <span className="required">*</span>
              </label>
              <select
                id="edit-course"
                value={form.course}
                onChange={handleChange('course')}
                className={errors.course ? 'input-error' : ''}
                disabled={saving}
              >
                <option value="">Select a course...</option>
                {COURSE_OPTIONS.map((course) => (
                  <option key={course} value={course}>
                    {course}
                  </option>
                ))}
                {!isPresetCourse && student.course && (
                  <option value="__custom__">Custom: {student.course}</option>
                )}
                {isPresetCourse && <option value="__custom__">Other (Specify custom course)</option>}
              </select>
              {form.course === '__custom__' && (
                <input
                  type="text"
                  className={`custom-course-input ${errors.course ? 'input-error' : ''}`}
                  placeholder="Enter custom course name..."
                  value={customCourse}
                  onChange={(e) => {
                    setCustomCourse(e.target.value);
                    if (errors.course) {
                      setErrors((prev) => {
                        const next = { ...prev };
                        delete next.course;
                        return next;
                      });
                    }
                  }}
                  disabled={saving}
                />
              )}
              {errors.course && <span className="field-error">{errors.course}</span>}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 size={16} className="spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save size={16} />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
