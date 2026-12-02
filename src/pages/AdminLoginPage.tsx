import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowRight } from 'lucide-react';
import { apiFetch, ApiError } from '@/lib/api';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await apiFetch('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      navigate('/admin');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Admin sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="fv-card rounded-3xl p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 font-mono-tech text-xs font-semibold uppercase tracking-[0.18em] text-[#3dc8ff]">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          EDUXMEDIA OPERATIONS
        </div>
        <h1 className="font-display mt-2 text-2xl font-bold text-white">Admin Console Sign In</h1>
        <p className="mt-1 text-sm text-[#a39cb8]">
          Role-scoped access for Super Admin, Competition Manager, and Lead Manager.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-medium text-white/85">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="superadmin@futureverse2027.in"
              className="fv-input mt-1.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="block text-xs font-medium text-white/85">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="fv-input mt-1.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="fv-cta flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold text-white"
          >
            {loading ? 'Verifying...' : 'Enter Admin Console'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
