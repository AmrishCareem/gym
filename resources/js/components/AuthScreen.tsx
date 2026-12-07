import { useState } from 'react';
import {
  Activity,
  Calendar,
  Dumbbell,
  Eye,
  EyeOff,
  History,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { loginAccount, registerAccount } from '../db/storage';
import type { AuthUser, GuideGender, WeightUnit } from '../types/gym';

interface AuthScreenProps {
  onAuthenticated: (user: AuthUser) => void;
}

type AuthMode = 'login' | 'register';

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [remember, setRemember] = useState(true);
  const [unit, setUnit] = useState<WeightUnit>('kg');
  const [guideGender, setGuideGender] = useState<GuideGender>('male');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setPassword('');
    setPasswordConfirmation('');
    setShowPassword(false);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter your email address and password.');
      return;
    }

    if (mode === 'register') {
      if (name.trim().length < 2) {
        setError('Please enter your full name (at least 2 characters).');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
      if (password !== passwordConfirmation) {
        setError('Password confirmation does not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const user =
        mode === 'login'
          ? await loginAccount(trimmedEmail, password, remember)
          : await registerAccount({
              name: name.trim(),
              email: trimmedEmail,
              password,
              passwordConfirmation,
              unit,
              guideGender,
            });
      onAuthenticated(user);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : mode === 'login'
            ? 'Unable to sign in.'
            : 'Unable to create account.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-backdrop" aria-hidden="true" />

      <div className="auth-container">
        <section className="auth-showcase" aria-label="IronLog overview">
          <div className="auth-brand-row">
            <div className="brand-mark">
              <Dumbbell size={20} />
            </div>
            <div>
              <div className="brand-name">IronLog</div>
              <div className="brand-tag">Multi-User Training Studio</div>
            </div>
          </div>

          <h1 className="auth-hero-title">
            Your own calendar, workout splits &amp; rep history.
          </h1>
          <p className="auth-hero-sub">
            Sign in or register your personal account so your weekly schedule,
            active sessions, uploaded PDFs, and personal records stay isolated
            from friends sharing this site.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature-item">
              <span className="auth-feature-icon">
                <Calendar size={17} />
              </span>
              <div>
                <strong>Personal Weekly Calendar</strong>
                <span>
                  Schedule Chest, Back, Legs, or custom routines only for your
                  account.
                </span>
              </div>
            </div>
            <div className="auth-feature-item">
              <span className="auth-feature-icon">
                <History size={17} />
              </span>
              <div>
                <strong>Private Workout History &amp; PRs</strong>
                <span>
                  Track sets, weights, rest timers, and one-tap Repeat workouts.
                </span>
              </div>
            </div>
            <div className="auth-feature-item">
              <span className="auth-feature-icon">
                <Activity size={17} />
              </span>
              <div>
                <strong>5-Step Motion Video &amp; Prescriptions</strong>
                <span>
                  297+ guided exercises plus per-user uploaded workout plans.
                </span>
              </div>
            </div>
          </div>

          <div className="auth-trust-badge">
            <ShieldCheck size={15} />
            <span>Isolated per-user storage · Laravel Sessions &amp; MySQL</span>
          </div>
        </section>

        <section className="auth-card" aria-label="Account authentication">
          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'auth-tab-active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'auth-tab-active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Create Account
            </button>
          </div>

          <div className="auth-card-head">
            <h2>
              {mode === 'login' ? 'Welcome back' : 'Create your athlete account'}
            </h2>
            <p className="muted">
              {mode === 'login'
                ? 'Sign in to load your calendar, planned days, and workout history.'
                : 'Set up your own private training space in seconds.'}
            </p>
          </div>

          {error && (
            <div className="alert-error" role="alert">
              {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {mode === 'register' && (
              <label className="auth-field">
                <span>Full Name</span>
                <div className="auth-input-wrap">
                  <User size={16} className="auth-input-icon" />
                  <input
                    type="text"
                    autoComplete="name"
                    placeholder="Alex Morgan"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </label>
            )}

            <label className="auth-field">
              <span>Email Address</span>
              <div className="auth-input-wrap">
                <Mail size={16} className="auth-input-icon" />
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </label>

            <label className="auth-field">
              <span>Password</span>
              <div className="auth-input-wrap">
                <Lock size={16} className="auth-input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder={mode === 'login' ? 'Enter password' : 'Minimum 6 characters'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((s) => !s)}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </label>

            {mode === 'register' && (
              <>
                <label className="auth-field">
                  <span>Confirm Password</span>
                  <div className="auth-input-wrap">
                    <Lock size={16} className="auth-input-icon" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Re-enter password"
                      value={passwordConfirmation}
                      onChange={(e) => setPasswordConfirmation(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((s) => !s)}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </label>

                <div className="auth-prefs-row">
                  <div className="auth-pref-group">
                    <span className="auth-pref-label">Weight Unit</span>
                    <div className="segmented segmented-sm">
                      <button
                        type="button"
                        className={unit === 'kg' ? 'seg-active' : ''}
                        onClick={() => setUnit('kg')}
                      >
                        KG
                      </button>
                      <button
                        type="button"
                        className={unit === 'lb' ? 'seg-active' : ''}
                        onClick={() => setUnit('lb')}
                      >
                        LB
                      </button>
                    </div>
                  </div>

                  <div className="auth-pref-group">
                    <span className="auth-pref-label">Body Guide</span>
                    <div className="segmented segmented-sm">
                      <button
                        type="button"
                        className={guideGender === 'male' ? 'seg-active' : ''}
                        onClick={() => setGuideGender('male')}
                      >
                        Male
                      </button>
                      <button
                        type="button"
                        className={guideGender === 'female' ? 'seg-active' : ''}
                        onClick={() => setGuideGender('female')}
                      >
                        Female
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            {mode === 'login' && (
              <label className="auth-remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <span>Keep me signed in on this browser</span>
              </label>
            )}

            <button
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={submitting}
            >
              {submitting
                ? mode === 'login'
                  ? 'Signing in…'
                  : 'Creating account…'
                : mode === 'login'
                  ? 'Sign In to My Account'
                  : 'Create My Account'}
            </button>
          </form>

          <div className="auth-switch-foot">
            {mode === 'login' ? (
              <>
                <span>First time here?</span>{' '}
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => switchMode('register')}
                >
                  Create a new account
                </button>
              </>
            ) : (
              <>
                <span>Already have an account?</span>{' '}
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => switchMode('login')}
                >
                  Sign in instead
                </button>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
