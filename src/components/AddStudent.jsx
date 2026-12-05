import { useState } from 'react';
import { UserPlus, RotateCcw, Users, Loader2 } from 'lucide-react';
import {
  COURSE_OPTIONS,
  createStudent,
  validateStudentInput,
} from '../services/studentService';

const INITIAL_FORM = {
  full_name: '',
  email: '',
  age: '',
  course: '',
  phone: '',
};

export default function AddStudent({ onStudentAdded, onNotify, onNavigate, isConfigured }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [customCourse, setCustomCourse] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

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

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setCustomCourse('');
    setErrors({});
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
      onNotify({
        type: 'error',
        title: 'Validation Error',
        message: 'Please correct the highlighted fields before submitting.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const created = await createStudent(payload);
      handleReset();
      onNotify({
        type: 'success',
        title: 'Student Registered',
        message: `${created.full_name} has been added to Supabase.`,
      });
      await onStudentAdded();
    } catch (err) {
      const message = err.message || 'Failed to register student.';
      if (message.toLowerCase().includes('email')) {
        setErrors((prev) => ({ ...prev, email: message }));
      }
      onNotify({
        type: 'error',
        title: 'Registration Failed',
        message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1>Add New Student</h1>
          <p className="page-subtitle">
            Register a new student record directly into your Supabase PostgreSQL database.
          </p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('students')}
          >
            <Users size={16} />
            <span>View Student Records</span>
          </button>
        </div>
      </div>

      <div className="form-layout">
        <section className="card form-card">
          <div className="card-header">
            <div>
              <h2>Student Registration Form</h2>
              <p className="card-subtitle">All fields are required and validated before saving.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="student-form">
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="add-full-name">
                  Full Name <span className="required">*</span>
                </label>
                <input
                  id="add-full-name"
                  type="text"
                  placeholder="e.g. Ayesha Khan"
                  value={form.full_name}
                  onChange={handleChange('full_name')}
                  className={errors.full_name ? 'input-error' : ''}
                  disabled={submitting}
                />
                {errors.full_name && <span className="field-error">{errors.full_name}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="add-email">
                  Email Address <span className="required">*</span>
                </label>
                <input
                  id="add-email"
                  type="email"
                  placeholder="e.g. ayesha.khan@university.edu"
                  value={form.email}
                  onChange={handleChange('email')}
                  className={errors.email ? 'input-error' : ''}
                  disabled={submitting}
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="add-age">
                  Age <span className="required">*</span>
                </label>
                <input
                  id="add-age"
                  type="number"
                  min={15}
                  max={120}
                  placeholder="e.g. 21"
                  value={form.age}
                  onChange={handleChange('age')}
                  className={errors.age ? 'input-error' : ''}
                  disabled={submitting}
                />
                {errors.age && <span className="field-error">{errors.age}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="add-phone">
                  Phone Number <span className="required">*</span>
                </label>
                <input
                  id="add-phone"
                  type="tel"
                  placeholder="e.g. +1 (555) 234-5678"
                  value={form.phone}
                  onChange={handleChange('phone')}
                  className={errors.phone ? 'input-error' : ''}
                  disabled={submitting}
                />
                {errors.phone && <span className="field-error">{errors.phone}</span>}
              </div>

              <div className="form-group form-group-full">
                <label htmlFor="add-course">
                  Course <span className="required">*</span>
                </label>
                <select
                  id="add-course"
                  value={form.course}
                  onChange={handleChange('course')}
                  className={errors.course ? 'input-error' : ''}
                  disabled={submitting}
                >
                  <option value="">Select a course...</option>
                  {COURSE_OPTIONS.map((course) => (
                    <option key={course} value={course}>
                      {course}
                    </option>
                  ))}
                  <option value="__custom__">Other (Specify custom course)</option>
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
                    disabled={submitting}
                  />
                )}
                {errors.course && <span className="field-error">{errors.course}</span>}
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleReset}
                disabled={submitting}
              >
                <RotateCcw size={16} />
                <span>Clear Form</span>
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || !isConfigured}
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="spin" />
                    <span>Saving to Supabase...</span>
                  </>
                ) : (
                  <>
                    <UserPlus size={16} />
                    <span>Register Student</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        <aside className="card info-card">
          <h3>Database Validation Rules</h3>
          <ul className="info-list">
            <li>
              <strong>Unique Email:</strong> Checked against Supabase before insert and enforced by a
              case-insensitive PostgreSQL unique index.
            </li>
            <li>
              <strong>Age Range:</strong> Must be a whole number between 15 and 120 (enforced in UI
              and PostgreSQL <code>CHECK</code> constraint).
            </li>
            <li>
              <strong>Auto-Generated UUID:</strong> Supabase assigns a unique <code>uuid</code> primary
              key and <code>created_at</code> timestamp automatically.
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
