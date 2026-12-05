import { useState, useMemo } from 'react';
import {
  Search,
  RefreshCw,
  UserPlus,
  Pencil,
  Trash2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Loader2,
  Users,
} from 'lucide-react';
import { deleteStudent } from '../services/studentService';
import EditStudentModal from './EditStudentModal';
import DeleteConfirmModal from './DeleteConfirmModal';

function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function shortenUuid(id) {
  if (!id) return '—';
  return id.slice(0, 8);
}

export default function StudentList({
  students,
  loading,
  error,
  onRefresh,
  onNavigate,
  onNotify,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');
  const [sortField, setSortField] = useState('created_at');
  const [sortDirection, setSortDirection] = useState('desc');

  const [editingStudent, setEditingStudent] = useState(null);
  const [deletingStudent, setDeletingStudent] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const availableCourses = useMemo(() => {
    const set = new Set(students.map((s) => s.course).filter(Boolean));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [students]);

  const filteredAndSortedStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = students.filter((student) => {
      const matchesCourse = courseFilter === 'all' || student.course === courseFilter;
      if (!matchesCourse) return false;
      if (!q) return true;
      return (
        student.full_name?.toLowerCase().includes(q) ||
        student.email?.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      let comparison = 0;
      if (sortField === 'age') {
        comparison = Number(a.age) - Number(b.age);
      } else if (sortField === 'created_at') {
        comparison = new Date(a.created_at) - new Date(b.created_at);
      } else {
        comparison = String(a[sortField] || '').localeCompare(String(b[sortField] || ''));
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [students, searchQuery, courseFilter, sortField, sortDirection]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'created_at' ? 'desc' : 'asc');
    }
  };

  const renderSortIcon = (field) => {
    if (sortField !== field) return <ArrowUpDown size={14} className="sort-icon-muted" />;
    return sortDirection === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />;
  };

  const handleConfirmDelete = async () => {
    if (!deletingStudent) return;
    setIsDeleting(true);
    try {
      await deleteStudent(deletingStudent.id);
      onNotify({
        type: 'success',
        title: 'Student Deleted',
        message: `${deletingStudent.full_name} was removed from Supabase.`,
      });
      setDeletingStudent(null);
      await onRefresh();
    } catch (err) {
      onNotify({
        type: 'error',
        title: 'Delete Failed',
        message: err.message || 'Could not delete student record.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1>Student Records</h1>
          <p className="page-subtitle">
            Browse, search, filter, edit, and delete live student records from Supabase.
          </p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onRefresh}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
            <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('add-student')}
          >
            <UserPlus size={16} />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <strong>Database Error:</strong> {error}
        </div>
      )}

      <section className="card">
        <div className="table-toolbar">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search by full name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search students by name or email"
            />
          </div>

          <div className="toolbar-controls">
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              aria-label="Filter by course"
              className="filter-select"
            >
              <option value="all">All Courses ({students.length})</option>
              {availableCourses.map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>

            <span className="record-counter">
              Showing {filteredAndSortedStudents.length} of {students.length}
            </span>
          </div>
        </div>

        {loading && students.length === 0 ? (
          <div className="table-state">
            <Loader2 size={28} className="spin state-icon" />
            <p>Fetching student records from Supabase...</p>
          </div>
        ) : filteredAndSortedStudents.length === 0 ? (
          <div className="table-state">
            <Users size={32} className="state-icon-muted" />
            <h3>
              {students.length === 0
                ? 'No students registered yet'
                : 'No matching students found'}
            </h3>
            <p>
              {students.length === 0
                ? 'Add your first student record to see live data from Supabase.'
                : 'Try adjusting your search query or course filter.'}
            </p>
            {students.length === 0 ? (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onNavigate('add-student')}
              >
                <UserPlus size={15} />
                <span>Add First Student</span>
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearchQuery('');
                  setCourseFilter('all');
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>
                    <button
                      type="button"
                      className="sort-btn"
                      onClick={() => handleSort('full_name')}
                    >
                      <span>Full Name</span>
                      {renderSortIcon('full_name')}
                    </button>
                  </th>
                  <th>
                    <button
                      type="button"
                      className="sort-btn"
                      onClick={() => handleSort('email')}
                    >
                      <span>Email</span>
                      {renderSortIcon('email')}
                    </button>
                  </th>
                  <th>
                    <button
                      type="button"
                      className="sort-btn"
                      onClick={() => handleSort('age')}
                    >
                      <span>Age</span>
                      {renderSortIcon('age')}
                    </button>
                  </th>
                  <th>
                    <button
                      type="button"
                      className="sort-btn"
                      onClick={() => handleSort('course')}
                    >
                      <span>Course</span>
                      {renderSortIcon('course')}
                    </button>
                  </th>
                  <th>Phone</th>
                  <th>
                    <button
                      type="button"
                      className="sort-btn"
                      onClick={() => handleSort('created_at')}
                    >
                      <span>Registration Date</span>
                      {renderSortIcon('created_at')}
                    </button>
                  </th>
                  <th className="th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedStudents.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <code className="uuid-chip" title={student.id}>
                        {shortenUuid(student.id)}
                      </code>
                    </td>
                    <td className="cell-strong">{student.full_name}</td>
                    <td className="cell-muted">{student.email}</td>
                    <td>{student.age}</td>
                    <td>
                      <span className="badge badge-course">{student.course}</span>
                    </td>
                    <td className="cell-nowrap">{student.phone}</td>
                    <td className="cell-nowrap">{formatDateTime(student.created_at)}</td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          className="btn-action btn-action-edit"
                          onClick={() => setEditingStudent(student)}
                          title="Edit student"
                        >
                          <Pencil size={14} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          className="btn-action btn-action-delete"
                          onClick={() => setDeletingStudent(student)}
                          title="Delete student"
                        >
                          <Trash2 size={14} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <EditStudentModal
        student={editingStudent}
        onClose={() => setEditingStudent(null)}
        onSaved={onRefresh}
        onNotify={onNotify}
      />

      <DeleteConfirmModal
        student={deletingStudent}
        deleting={isDeleting}
        onCancel={() => !isDeleting && setDeletingStudent(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
