import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { PlayerPublic } from '@shared/types';
import { apiFetch, ApiError } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

interface CollegeOption {
  id: string;
  name: string;
  city: string;
  state: string;
}

export function RegisterPage() {
  const navigate = useNavigate();
  const { setPlayer } = useAuth();
  const [colleges, setColleges] = useState<CollegeOption[]>([]);
  const [collegeSearch, setCollegeSearch] = useState('');
  const [collegeId, setCollegeId] = useState('');
  const [customCollegeName, setCustomCollegeName] = useState('');
  const [customCollegeCity, setCustomCollegeCity] = useState('');
  const [fullName, setFullName] = useState('');
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [degree, setDegree] = useState('B.Tech / B.E.');
  const [graduationYear, setGraduationYear] = useState('2027');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<{ colleges: CollegeOption[] }>('/api/colleges')
      .then((res) => setColleges(res.colleges))
      .catch(() => {});
  }, []);

  const filteredColleges = colleges.filter((c) =>
    `${c.name} ${c.city} ${c.state}`.toLowerCase().includes(collegeSearch.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiFetch<{ player: PlayerPublic }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          nickname,
          email,
          phone,
          password,
          collegeId: collegeId || 'other',
          customCollegeName: collegeId === 'other' || !collegeId ? customCollegeName : undefined,
          customCollegeCity: collegeId === 'other' || !collegeId ? customCollegeCity : undefined,
          degree,
          graduationYear: Number(graduationYear),
        }),
      });
      setPlayer(res.player);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to complete registration.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="fv-card rounded-3xl p-6 sm:p-8">
        <div className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[#3dc8ff]">
          SEASON 2027 · STUDENT REGISTRATION
        </div>
        <h1 className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl">
          Claim your Player ID
        </h1>
        <p className="mt-1.5 text-sm text-[#a39cb8]">
          Free for undergraduate students in India. One official scored attempt per Player ID.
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
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="full-name" className="block text-xs font-medium text-white/85">
                Full Name
              </label>
              <input
                id="full-name"
                name="full-name"
                type="text"
                required
                autoComplete="name"
                enterKeyHint="next"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Sharma"
                className="fv-input mt-1.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="nickname" className="block text-xs font-medium text-white/85">
                Leaderboard Nickname
              </label>
              <input
                id="nickname"
                name="nickname"
                type="text"
                required
                minLength={2}
                maxLength={32}
                enterKeyHint="next"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="NovaAarav"
                className="fv-input mt-1.5 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-email" className="block text-xs font-medium text-white/85">
                Email Address
              </label>
              <span className="mt-0.5 block text-[11px] text-[#a39cb8]">
                Format: you@college.edu.in
              </span>
              <input
                id="reg-email"
                name="email"
                type="email"
                required
                spellCheck={false}
                autoComplete="username"
                enterKeyHint="next"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="fv-input mt-1 text-sm"
              />
            </div>

            <div>
              <label htmlFor="reg-phone" className="block text-xs font-medium text-white/85">
                Mobile Number (India)
              </label>
              <span className="mt-0.5 block text-[11px] text-[#a39cb8]">
                Used only for winner verification
              </span>
              <input
                id="reg-phone"
                name="phone"
                type="tel"
                required
                autoComplete="tel"
                enterKeyHint="next"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="fv-input mt-1 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="college-search" className="block text-xs font-medium text-white/85">
              Search &amp; Select Your College
            </label>
            <input
              id="college-search"
              type="search"
              enterKeyHint="search"
              value={collegeSearch}
              onChange={(e) => setCollegeSearch(e.target.value)}
              placeholder="Filter colleges (e.g., Miranda, MAIT, Gargi, JIIT, DU)..."
              className="fv-input mt-1.5 text-sm"
            />
            <select
              id="college-select"
              aria-label="College"
              required
              value={collegeId}
              onChange={(e) => setCollegeId(e.target.value)}
              className="fv-input mt-2 text-sm"
            >
              <option value="">-- Choose your college ({filteredColleges.length} available) --</option>
              {filteredColleges.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.city})
                </option>
              ))}
              <option value="other">Other / My college is not listed</option>
            </select>
          </div>

          {(collegeId === 'other' || (!collegeId && collegeSearch.length > 2 && filteredColleges.length === 0)) && (
            <div className="grid gap-3 rounded-2xl border border-[#9159f3]/30 bg-[#9159f3]/10 p-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="custom-college" className="block text-xs font-medium text-white/90">
                  Official College Name
                </label>
                <input
                  id="custom-college"
                  type="text"
                  required
                  value={customCollegeName}
                  onChange={(e) => setCustomCollegeName(e.target.value)}
                  placeholder="Enter full college name"
                  className="fv-input mt-1 text-sm"
                />
              </div>
              <div>
                <label htmlFor="custom-city" className="block text-xs font-medium text-white/90">
                  City
                </label>
                <input
                  id="custom-city"
                  type="text"
                  value={customCollegeCity}
                  onChange={(e) => setCustomCollegeCity(e.target.value)}
                  placeholder="City"
                  className="fv-input mt-1 text-sm"
                />
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="degree" className="block text-xs font-medium text-white/85">
                Undergraduate Degree
              </label>
              <select
                id="degree"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                className="fv-input mt-1.5 text-sm"
              >
                <option value="B.Tech / B.E.">B.Tech / B.E.</option>
                <option value="B.Sc. / BCA">B.Sc. / BCA</option>
                <option value="B.Com / BBA / BMS">B.Com / BBA / BMS</option>
                <option value="B.A. / B.Des">B.A. / B.Des</option>
                <option value="Integrated / Other UG">Integrated / Other UG</option>
              </select>
            </div>
            <div>
              <label htmlFor="grad-year" className="block text-xs font-medium text-white/85">
                Graduation Year
              </label>
              <select
                id="grad-year"
                value={graduationYear}
                onChange={(e) => setGraduationYear(e.target.value)}
                className="fv-input mt-1.5 text-sm"
              >
                {[2026, 2027, 2028, 2029, 2030].map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="new-password" className="block text-xs font-medium text-white/85">
              Password
            </label>
            <span id="pw-hint" className="mt-0.5 block text-[11px] text-[#a39cb8]">
              Minimum 8 characters
            </span>
            <div className="relative mt-1">
              <input
                id="new-password"
                name="new-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                enterKeyHint="done"
                aria-describedby="pw-hint"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                className="fv-input pr-12 text-sm"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-2 flex items-center px-2 text-white/60 hover:text-white"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="fv-cta mt-2 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {submitting ? 'Generating Player ID...' : 'Create account & claim Player ID'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-[#a39cb8]">
          <span>Already registered?</span>
          <Link to="/login" className="font-semibold text-[#c084fc] hover:text-white">
            Sign in instead
          </Link>
        </div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const { setPlayer } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<{ player: PlayerPublic }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setPlayer(res.player);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6 sm:py-16">
      <div className="fv-card rounded-3xl p-6 sm:p-8">
        <div className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[#3dc8ff]">
          WELCOME BACK
        </div>
        <h1 className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl">
          Sign in to Futureverse
        </h1>
        <p className="mt-1.5 text-sm text-[#a39cb8]">
          Resume your championship run, view your Future Profile, or download your certificate.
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
            <label htmlFor="login-email" className="block text-xs font-medium text-white/85">
              Email Address
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              required
              spellCheck={false}
              autoComplete="username"
              enterKeyHint="next"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="fv-input mt-1.5 text-sm"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className="block text-xs font-medium text-white/85">
                Password
              </label>
              <Link to="/forgot-password" className="text-xs text-[#c084fc] hover:text-white">
                Forgot password?
              </Link>
            </div>
            <div className="relative mt-1.5">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                enterKeyHint="done"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="fv-input pr-12 text-sm"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-2 flex items-center px-2 text-white/60 hover:text-white"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="fv-cta flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign in'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-[#a39cb8]">
          <span>New to Futureverse 2027?</span>
          <Link to="/register" className="font-semibold text-[#c084fc] hover:text-white">
            Create Player ID
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setMessage(res.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="fv-card rounded-3xl p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-white">Reset password</h1>
        <p className="mt-1.5 text-sm text-[#a39cb8]">
          Enter your registered email address and we will queue recovery instructions.
        </p>

        {message ? (
          <div className="mt-5 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4" />
              Request recorded
            </div>
            <p className="mt-1">{message}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="reset-email" className="block text-xs font-medium text-white/85">
                Email Address
              </label>
              <input
                id="reset-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="fv-input mt-1.5 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="fv-cta w-full rounded-full py-3.5 text-sm font-semibold text-white"
            >
              {loading ? 'Sending...' : 'Send reset instructions'}
            </button>
          </form>
        )}

        <div className="mt-5 text-center text-xs">
          <Link to="/login" className="font-semibold text-[#c084fc] hover:text-white">
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
