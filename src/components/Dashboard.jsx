import {
  Users,
  BookOpen,
  UserCheck,
  Database,
  RefreshCw,
  UserPlus,
  ArrowRight,
  Calendar,
} from 'lucide-react';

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

export default function Dashboard({
  students,
  loading,
  error,
  lastSyncedAt,
  onRefresh,
  onNavigate,
}) {
  const totalStudents = students.length;

  const courseCounts = students.reduce((acc, student) => {
    const courseName = student.course?.trim() || 'Unassigned';
    acc[courseName] = (acc[courseName] || 0) + 1;
    return acc;
  }, {});

  const registeredCoursesCount = Object.keys(courseCounts).length;

  // Students are ordered by created_at DESC from Supabase, so index 0 is latest
  const sortedByLatest = [...students].sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );
  const latestStudent = sortedByLatest[0] || null;
  const recentStudents = sortedByLatest.slice(0, 5);
  const totalDatabaseRecords = totalStudents;

  const courseEntries = Object.entries(courseCounts).sort((a, b) => b[1] - a[1]);

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p className="page-subtitle">
            Live PostgreSQL metrics calculated directly from your Supabase <code>students</code> table.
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
            <span>{loading ? 'Refreshing...' : 'Refresh Database'}</span>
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

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon stat-icon-indigo">
            <Users size={22} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Students</span>
            <span className="stat-value">{loading && totalStudents === 0 ? '—' : totalStudents}</span>
            <span className="stat-meta">Active rows in students</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-emerald">
            <BookOpen size={22} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Registered Courses</span>
            <span className="stat-value">
              {loading && totalStudents === 0 ? '—' : registeredCoursesCount}
            </span>
            <span className="stat-meta">Distinct courses enrolled</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-amber">
            <UserCheck size={22} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Latest Registered Student</span>
            <span className="stat-value stat-value-sm" title={latestStudent?.full_name || ''}>
              {latestStudent ? latestStudent.full_name : 'No records yet'}
            </span>
            <span className="stat-meta">
              {latestStudent
                ? `${latestStudent.course} · ${formatDate(latestStudent.created_at)}`
                : 'Add a student to populate'}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-slate">
            <Database size={22} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Database Records</span>
            <span className="stat-value">
              {loading && totalStudents === 0 ? '—' : totalDatabaseRecords}
            </span>
            <span className="stat-meta">
              {lastSyncedAt
                ? `Synced at ${lastSyncedAt.toLocaleTimeString()}`
                : 'Not synced yet'}
            </span>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h2>Recent Registrations</h2>
              <p className="card-subtitle">Most recently added records from Supabase</p>
            </div>
            <button
              type="button"
              className="btn-link"
              onClick={() => onNavigate('students')}
            >
              <span>View all</span>
              <ArrowRight size={15} />
            </button>
          </div>

          {loading && students.length === 0 ? (
            <div className="empty-box">Loading records from Supabase...</div>
          ) : recentStudents.length === 0 ? (
            <div className="empty-box">
              <p>No student records found in the database.</p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onNavigate('add-student')}
              >
                Register First Student
              </button>
            </div>
          ) : (
            <div className="recent-list">
              {recentStudents.map((student) => (
                <div key={student.id} className="recent-item">
                  <div className="recent-avatar">
                    {student.full_name?.charAt(0).toUpperCase() || 'S'}
                  </div>
                  <div className="recent-details">
                    <div className="recent-name">{student.full_name}</div>
                    <div className="recent-email">{student.email}</div>
                  </div>
                  <div className="recent-meta">
                    <span className="badge badge-course">{student.course}</span>
                    <span className="recent-date">
                      <Calendar size={12} />
                      {formatDate(student.created_at)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2>Course Enrollment Breakdown</h2>
              <p className="card-subtitle">Distribution across registered courses</p>
            </div>
          </div>

          {courseEntries.length === 0 ? (
            <div className="empty-box">
              Course statistics will appear here once students are registered.
            </div>
          ) : (
            <div className="course-bars">
              {courseEntries.map(([course, count]) => {
                const percentage = Math.round((count / totalStudents) * 100);
                return (
                  <div key={course} className="course-bar-item">
                    <div className="course-bar-label">
                      <span>{course}</span>
                      <span className="course-bar-count">
                        {count} {count === 1 ? 'student' : 'students'} ({percentage}%)
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
