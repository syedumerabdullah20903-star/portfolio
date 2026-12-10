import { ArrowLeft, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import type { AdminUserPublic } from '../../types/cms';
import { useAdmin } from '../AdminContext';
import { FieldLabel, inputClass } from '../components/AdminUI';

export function AdminLoginPage() {
  const { user, setupRequired, loadingAuth, setAuthenticatedUser, notifySuccess } = useAdmin();
  const navigate = useNavigate();

  const [name, setName] = useState('Syed Umer Abdullah');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!loadingAuth && user) {
      navigate('/admin', { replace: true });
    }
  }, [loadingAuth, user, navigate]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post<{ user: AdminUserPublic }>('/api/auth/login', {
        email,
        password,
      });
      setAuthenticatedUser(res.user);
      notifySuccess('Signed in to Portfolio Admin');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 10) {
      setError('Password must be at least 10 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post<{ user: AdminUserPublic }>('/api/auth/setup', {
        name,
        email,
        password,
      });
      setAuthenticatedUser(res.user);
      notifySuccess('Administrator account created and signed in');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Initial setup failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingAuth) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#050811] text-slate-300">
        <Loader2 className="h-6 w-6 animate-spin text-[#00FFA3]" />
      </div>
    );
  }

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#050811] px-4 py-12 text-slate-100">
      <div className="w-full max-w-md space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-[#00FFA3]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Portfolio</span>
        </Link>

        <div className="rounded-2xl border border-slate-800 bg-[#0B1120] p-6 shadow-2xl sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-500/30 bg-teal-500/10 text-[#00FFA3]">
              {setupRequired ? <ShieldCheck className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-white">
                {setupRequired ? 'Create Admin Account' : 'Admin Sign In'}
              </h1>
              <p className="text-xs text-slate-400">
                {setupRequired
                  ? 'First-time setup: claim your administrator credentials.'
                  : 'Sign in to manage your dynamic portfolio content.'}
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-lg border border-rose-500/40 bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-200"
            >
              {error}
            </div>
          )}

          {setupRequired ? (
            <form onSubmit={(e) => void handleSetup(e)} className="mt-6 space-y-4">
              <FieldLabel label="Full Name" required>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputClass}
                />
              </FieldLabel>

              <FieldLabel label="Admin Email" required>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </FieldLabel>

              <FieldLabel label="Password" required hint="Min 10 characters">
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                />
              </FieldLabel>

              <FieldLabel label="Confirm Password" required>
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputClass}
                />
              </FieldLabel>

              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#00FFA3] px-4 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-teal-300 disabled:opacity-60 cursor-pointer"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Create Admin &amp; Enter Dashboard</span>
              </button>
            </form>
          ) : (
            <form onSubmit={(e) => void handleLogin(e)} className="mt-6 space-y-4">
              <FieldLabel label="Email" required>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </FieldLabel>

              <FieldLabel label="Password" required>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                />
              </FieldLabel>

              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#00FFA3] px-4 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-teal-300 disabled:opacity-60 cursor-pointer"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Sign In</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
