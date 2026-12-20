import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      await signup(name, email, password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to create your account.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-enter mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="paper-sheet overflow-hidden grid md:grid-cols-12">
        <div className="relative hidden md:block md:col-span-5 bg-brown">
          <img
            src="/images/doc-sambar-rasam.jpg"
            alt="Traditional Tamil clay pots, banana leaf, and anjarai petti spice box"
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brown/90 via-brown/30 to-transparent p-6 flex flex-col justify-end text-ivory">
            <p className="font-tamil text-sm font-semibold text-turmeric">
              பாட்டியின் கைமணம்
            </p>
            <p className="font-display text-lg font-bold leading-snug mt-1">
              Preserve your grandmother’s voice and recipes for generations to come.
            </p>
          </div>
        </div>

        <div className="p-7 sm:p-10 md:col-span-7">
          <div className="space-y-1">
            <p className="font-tamil text-sm font-semibold text-maroon">புதிய கணக்கு</p>
            <h1 className="font-display text-3xl font-bold text-brown">Create Family Diary</h1>
            <p className="text-sm text-brown-muted">
              Start preserving Paati’s spoken recipes in minutes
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
              <label htmlFor="signup-name" className="block text-sm font-semibold text-brown">
                Full name
              </label>
              <input
                id="signup-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                minLength={2}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Kavya Sundaram"
                className="w-full rounded-md border border-beige-deep bg-sandalwood/45 px-3.5 py-2.5 text-base text-brown placeholder:text-brown-muted/60 min-h-[48px]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="signup-email" className="block text-sm font-semibold text-brown">
                Email address
              </label>
              <input
                id="signup-email"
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
              <label htmlFor="signup-password" className="block text-sm font-semibold text-brown">
                Password
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  aria-describedby="password-hint"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="At least 6 characters"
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
              <p id="password-hint" className="text-xs text-brown-muted">
                Minimum 6 characters.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-maroon px-5 py-3 text-base font-semibold text-ivory hover:bg-terracotta disabled:opacity-60 transition-colors min-h-[48px] cursor-pointer"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Creating diary...' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-brown-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-maroon hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
