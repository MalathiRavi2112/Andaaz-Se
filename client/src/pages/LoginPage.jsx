import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-enter mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="paper-sheet overflow-hidden grid md:grid-cols-12">
        <div className="relative hidden md:block md:col-span-5 bg-brown">
          <img
            src="/images/doc-paati-hero.jpg"
            alt="Tamil Paati in her ancestral kitchen"
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brown/90 via-brown/30 to-transparent p-6 flex flex-col justify-end text-ivory">
            <p className="font-tamil text-sm font-semibold text-turmeric">வணக்கம் · Vanakkam</p>
            <p className="font-display text-lg font-bold leading-snug mt-1">
              Step back into Paati’s kitchen and open your family recipe diary.
            </p>
          </div>
        </div>

        <div className="p-7 sm:p-10 md:col-span-7">
          <div className="space-y-1">
            <p className="font-tamil text-sm font-semibold text-maroon">உள்நுழைக</p>
            <h1 className="font-display text-3xl font-bold text-brown">Welcome Back</h1>
            <p className="text-sm text-brown-muted">
              Sign in to access your saved recipes and voice recordings
            </p>
          </div>

          {error && (
            <div
              role="alert"
              aria-live="assertive"
              className="mt-5 flex items-start gap-2.5 rounded-md border border-red-300 bg-red-100/80 p-3.5 text-sm text-red-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-sm font-semibold text-brown">
                Email address
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                autocorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="you@example.com"
                className="w-full rounded-md border border-beige-deep bg-sandalwood/45 px-3.5 py-2.5 text-base text-brown placeholder:text-brown-muted/60 min-h-[48px]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="block text-sm font-semibold text-brown">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter your password"
                  className="w-full rounded-md border border-beige-deep bg-sandalwood/45 px-3.5 py-2.5 pr-12 text-base text-brown placeholder:text-brown-muted/60 min-h-[48px]"
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-brown-muted hover:text-brown cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-maroon px-5 py-3 text-base font-semibold text-ivory hover:bg-terracotta disabled:opacity-60 transition-colors min-h-[48px] cursor-pointer"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Signing in...' : 'Log In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-brown-muted">
            New to Andaaz Se?{' '}
            <Link to="/signup" className="font-semibold text-maroon hover:underline">
              Create your family diary
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
