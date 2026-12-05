import { useState, useEffect } from 'react';
import { X, LogIn, UserPlus, KeyRound, User, Loader2, LogOut, Save } from 'lucide-react';
import {
  signInWithEmail,
  signUpWithEmail,
  sendPasswordResetEmail,
  updateUserPassword,
  updateUserProfile,
  signOut,
} from '../services/authService';

export default function AuthModal({
  isOpen,
  initialMode = 'login',
  user,
  profile,
  onClose,
  onNotify,
  onProfileUpdated,
}) {
  const [mode, setMode] = useState(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setFormError('');
      setPassword('');
      setConfirmPassword('');
      if (initialMode === 'profile') {
        setFullName(profile?.full_name || user?.user_metadata?.full_name || '');
        setEmail(user?.email || '');
      } else {
        setFullName('');
        setEmail('');
      }
    }
  }, [isOpen, initialMode, user, profile]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (mode === 'login') {
      if (!email.trim() || !password) {
        setFormError('Email and password are required.');
        return;
      }
      setSubmitting(true);
      try {
        await signInWithEmail({ email, password });
        onNotify({
          type: 'success',
          title: 'Signed In',
          message: `Welcome back, ${email.trim().toLowerCase()}.`,
        });
        onClose();
      } catch (err) {
        setFormError(err.message || 'Sign in failed.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'register') {
      if (!fullName.trim() || !email.trim() || password.length < 6) {
        setFormError('Full name, valid email, and a password of at least 6 characters are required.');
        return;
      }
      setSubmitting(true);
      try {
        const result = await signUpWithEmail({ email, password, fullName });
        if (result.session) {
          onNotify({
            type: 'success',
            title: 'Account Created',
            message: 'Your account is active and signed in.',
          });
          onClose();
        } else {
          onNotify({
            type: 'info',
            title: 'Verify Your Email',
            message: 'Account created! Check your inbox to confirm your email before signing in.',
          });
          setMode('login');
          setPassword('');
        }
      } catch (err) {
        setFormError(err.message || 'Registration failed.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'forgot') {
      if (!email.trim()) {
        setFormError('Please enter your email address.');
        return;
      }
      setSubmitting(true);
      try {
        await sendPasswordResetEmail(email);
        onNotify({
          type: 'success',
          title: 'Reset Email Sent',
          message: 'Check your inbox for the password reset link.',
        });
        setMode('login');
      } catch (err) {
        setFormError(err.message || 'Could not send reset email.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'recovery') {
      if (password.length < 6) {
        setFormError('New password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setFormError('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      try {
        await updateUserPassword(password);
        onNotify({
          type: 'success',
          title: 'Password Updated',
          message: 'Your password has been reset successfully.',
        });
        onClose();
      } catch (err) {
        setFormError(err.message || 'Failed to update password.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'profile' && user) {
      setSubmitting(true);
      try {
        const updated = await updateUserProfile(user.id, { full_name: fullName });
        onProfileUpdated?.(updated);
        onNotify({
          type: 'success',
          title: 'Profile Saved',
          message: 'Your profile details were updated.',
        });
        onClose();
      } catch (err) {
        setFormError(err.message || 'Failed to update profile.');
      } finally {
        setSubmitting(false);
      }
    }
  };

  const handleLogout = async () => {
    setSubmitting(true);
    try {
      await signOut();
      onNotify({
        type: 'info',
        title: 'Signed Out',
        message: 'You have been signed out of Supabase Auth.',
      });
      onClose();
    } catch (err) {
      setFormError(err.message || 'Sign out failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const titles = {
    login: 'Sign In to StudentDB',
    register: 'Create Account',
    forgot: 'Reset Password',
    recovery: 'Set New Password',
    profile: 'Account Profile',
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
      <div className="modal-card modal-card-sm">
        <div className="modal-header">
          <div>
            <h2 id="auth-modal-title">{titles[mode]}</h2>
            <p className="modal-subtitle">
              {mode === 'profile'
                ? 'Manage your Supabase Auth profile'
                : 'Authenticated access for private Storage & file metadata'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close authentication modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body" noValidate>
          {formError && (
            <div className="alert alert-error auth-alert" role="alert">
              {formError}
            </div>
          )}

          <div className="auth-fields">
            {(mode === 'register' || mode === 'profile') && (
              <div className="form-group">
                <label htmlFor="auth-full-name">Full Name</label>
                <input
                  id="auth-full-name"
                  type="text"
                  placeholder="e.g. Dr. Sara Ahmed"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  disabled={submitting}
                />
              </div>
            )}

            {(mode === 'login' || mode === 'register' || mode === 'forgot' || mode === 'profile') && (
              <div className="form-group">
                <label htmlFor="auth-email">Email Address</label>
                <input
                  id="auth-email"
                  type="email"
                  placeholder="you@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={submitting || mode === 'profile'}
                />
              </div>
            )}

            {(mode === 'login' || mode === 'register' || mode === 'recovery') && (
              <div className="form-group">
                <label htmlFor="auth-password">
                  {mode === 'recovery' ? 'New Password' : 'Password'}
                </label>
                <input
                  id="auth-password"
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting}
                />
              </div>
            )}

            {mode === 'recovery' && (
              <div className="form-group">
                <label htmlFor="auth-confirm-password">Confirm New Password</label>
                <input
                  id="auth-confirm-password"
                  type="password"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={submitting}
                />
              </div>
            )}
          </div>

          {mode === 'login' && (
            <div className="auth-links">
              <button
                type="button"
                className="btn-link"
                onClick={() => {
                  setFormError('');
                  setMode('forgot');
                }}
              >
                Forgot password?
              </button>
              <button
                type="button"
                className="btn-link"
                onClick={() => {
                  setFormError('');
                  setMode('register');
                }}
              >
                Create an account
              </button>
            </div>
          )}

          {(mode === 'register' || mode === 'forgot') && (
            <div className="auth-links">
              <button
                type="button"
                className="btn-link"
                onClick={() => {
                  setFormError('');
                  setMode('login');
                }}
              >
                Back to Sign In
              </button>
            </div>
          )}

          <div className="modal-footer">
            {mode === 'profile' ? (
              <>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleLogout}
                  disabled={submitting}
                >
                  <LogOut size={15} />
                  <span>Sign Out</span>
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? (
                    <Loader2 size={15} className="spin" />
                  ) : (
                    <Save size={15} />
                  )}
                  <span>Save Profile</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={onClose}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? (
                    <Loader2 size={15} className="spin" />
                  ) : mode === 'login' ? (
                    <LogIn size={15} />
                  ) : mode === 'register' ? (
                    <UserPlus size={15} />
                  ) : mode === 'forgot' || mode === 'recovery' ? (
                    <KeyRound size={15} />
                  ) : (
                    <User size={15} />
                  )}
                  <span>
                    {mode === 'login'
                      ? 'Sign In'
                      : mode === 'register'
                        ? 'Create Account'
                        : mode === 'forgot'
                          ? 'Send Reset Link'
                          : 'Update Password'}
                  </span>
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
