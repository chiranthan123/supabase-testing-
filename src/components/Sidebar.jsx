import {
  LayoutDashboard,
  Users,
  UserPlus,
  FolderOpen,
  FlaskConical,
  Database,
  X,
  LogIn,
  UserCheck,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'students', label: 'Student Records', icon: Users },
  { id: 'add-student', label: 'Add Student', icon: UserPlus },
  { id: 'files', label: 'File Manager', icon: FolderOpen },
  { id: 'ui-lab', label: 'UI Laboratory', icon: FlaskConical },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  studentCount,
  isConfigured,
  user,
  profile,
  onOpenAuth,
  isOpen,
  onClose,
}) {
  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-icon">
              <Database size={20} />
            </div>
            <div>
              <div className="brand-name">StudentDB</div>
              <div className="brand-sub">Supabase CRUD</div>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          <div className="nav-section-label">Workspace</div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectTab(item.id);
                  onClose();
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.id === 'students' && (
                  <span className="nav-badge">{studentCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          {user ? (
            <button
              type="button"
              className="sidebar-account-btn"
              onClick={() => {
                onOpenAuth('profile');
                onClose();
              }}
            >
              <div className="sidebar-account-avatar">
                {(profile?.full_name || user.email || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="sidebar-account-info">
                <div className="sidebar-account-name">
                  {profile?.full_name || user.email}
                </div>
                <div className="sidebar-account-role">
                  <UserCheck size={12} />
                  <span>Authenticated</span>
                </div>
              </div>
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary sidebar-signin-btn"
              onClick={() => {
                onOpenAuth('login');
                onClose();
              }}
              disabled={!isConfigured}
            >
              <LogIn size={16} />
              <span>Sign In / Register</span>
            </button>
          )}

          <div className={`connection-pill ${isConfigured ? 'connected' : 'disconnected'}`}>
            <span className="status-dot" />
            <span>
              {isConfigured ? 'Supabase Connected' : 'Setup Required (.env)'}
            </span>
          </div>
          <p className="sidebar-footnote">
            PostgreSQL via <code>@supabase/supabase-js</code>
          </p>
        </div>
      </aside>
    </>
  );
}
