import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { Menu, AlertTriangle } from 'lucide-react';
import { isSupabaseConfigured, supabaseConfigError } from './lib/supabaseClient';
import { fetchStudents } from './services/studentService';
import {
  getCurrentSession,
  subscribeToAuthChanges,
  fetchUserProfile,
} from './services/authService';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import StudentList from './components/StudentList';
import AddStudent from './components/AddStudent';
import FileManager from './components/FileManager';
import AuthModal from './components/AuthModal';
import ToastContainer from './components/ToastContainer';
import './App.css';

const UILaboratory = lazy(() => import('./ui-lab/UILaboratory'));

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [session, setSession] = useState(null);
  const [authInitialized, setAuthInitialized] = useState(!isSupabaseConfigured);
  const [profile, setProfile] = useState(null);
  const [authModal, setAuthModal] = useState({ open: false, mode: 'login' });

  const user = session?.user || null;

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    ({ type = 'info', title, message }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, title, message }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  const loadStudents = useCallback(async ({ showToastOnSuccess = false } = {}) => {
    if (!isSupabaseConfigured) {
      setError(supabaseConfigError);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const rows = await fetchStudents();
      setStudents(rows);
      setLastSyncedAt(new Date());
      if (showToastOnSuccess) {
        notify({
          type: 'success',
          title: 'Database Refreshed',
          message: `Loaded ${rows.length} student ${rows.length === 1 ? 'record' : 'records'} from Supabase.`,
        });
      }
    } catch (err) {
      const message = err.message || 'Failed to connect to Supabase.';
      setError(message);
      notify({
        type: 'error',
        title: 'Sync Error',
        message,
      });
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;

    let mounted = true;
    const syncProfile = async (nextSession) => {
      if (!nextSession?.user?.id) {
        if (mounted) setProfile(null);
        return;
      }
      try {
        const loadedProfile = await fetchUserProfile(nextSession.user.id);
        if (mounted) setProfile(loadedProfile);
      } catch {
        if (mounted) setProfile(null);
      }
    };

    getCurrentSession()
      .then((initialSession) => {
        if (!mounted) return;
        setSession(initialSession);
        setAuthInitialized(true);
        syncProfile(initialSession);
      })
      .catch(() => {
        if (mounted) setAuthInitialized(true);
      });

    const unsubscribe = subscribeToAuthChanges((event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setAuthInitialized(true);
      syncProfile(nextSession);
      if (event === 'PASSWORD_RECOVERY') {
        setAuthModal({ open: true, mode: 'recovery' });
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const openAuthModal = useCallback((mode = 'login') => {
    setAuthModal({ open: true, mode });
  }, []);

  const handleManualRefresh = () => loadStudents({ showToastOnSuccess: true });

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        studentCount={students.length}
        isConfigured={isSupabaseConfigured}
        user={user}
        profile={profile}
        onOpenAuth={openAuthModal}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-area">
        <header className="mobile-topbar">
          <button
            type="button"
            className="menu-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={22} />
          </button>
          <span className="mobile-brand">StudentDB</span>
        </header>

        <main className="main-content">
          {!isSupabaseConfigured && (
            <div className="config-banner" role="alert">
              <AlertTriangle size={20} className="config-banner-icon" />
              <div>
                <strong>Supabase Configuration Required</strong>
                <p>
                  Set <code>VITE_SUPABASE_URL</code> and your Publishable Key in{' '}
                  <code>VITE_SUPABASE_ANON_KEY</code> inside <code>.env.local</code>, ensure{' '}
                  <code>public.students</code> and its RLS policies exist, and restart Vite.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'dashboard' && (
            <Dashboard
              students={students}
              loading={loading}
              error={error}
              lastSyncedAt={lastSyncedAt}
              onRefresh={handleManualRefresh}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'students' && (
            <StudentList
              students={students}
              loading={loading}
              error={error}
              onRefresh={() => loadStudents()}
              onNavigate={setActiveTab}
              onNotify={notify}
            />
          )}

          {activeTab === 'add-student' && (
            <AddStudent
              onStudentAdded={() => loadStudents()}
              onNotify={notify}
              onNavigate={setActiveTab}
              isConfigured={isSupabaseConfigured}
            />
          )}

          {activeTab === 'files' && (
            <FileManager
              isConfigured={isSupabaseConfigured}
              students={students}
              user={user}
              authInitialized={authInitialized}
              onOpenAuth={openAuthModal}
              onNotify={notify}
            />
          )}

          {activeTab === 'ui-lab' && (
            <Suspense
              fallback={
                <div className="page-content">
                  <div className="empty-box">Loading UI Laboratory...</div>
                </div>
              }
            >
              <UILaboratory />
            </Suspense>
          )}
        </main>
      </div>

      <AuthModal
        isOpen={authModal.open}
        initialMode={authModal.mode}
        user={user}
        profile={profile}
        onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
        onNotify={notify}
        onProfileUpdated={setProfile}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
