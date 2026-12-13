import { useState } from 'react';
import { ArrowRight, Code2, Eye, EyeOff, ShieldCheck, Sparkles } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getApiError } from '../services/api';

/**
 * Shared split-screen layout for both the Login and Signup pages.
 */
function AuthShell({ children }) {
  return (
    <div className="auth-screen">
      <div className="auth-glow glow-one" />
      <div className="auth-glow glow-two" />

      <div className="auth-brand">
        <div className="brand-mark">
          <Code2 size={21} />
        </div>
        <span>
          code<span className="brand-accent">sphere</span>
          <sup>✳</sup>
        </span>
      </div>

      <div className="auth-layout">
        <section className="auth-story">
          <div className="eyebrow">
            <Sparkles size={14} /> YOUR CODING JOURNEY, IN SYNC
          </div>
          <h1>
            One space.
            <br />
            <span>Every milestone.</span>
          </h1>
          <p>
            Bring your competitive programming progress together. See the bigger picture,
            stay consistent, and keep moving forward.
          </p>

          <div className="story-metrics">
            <div>
              <strong>03</strong>
              <span>platforms</span>
            </div>
            <div>
              <strong>01</strong>
              <span>unified view</span>
            </div>
            <div>
              <strong>∞</strong>
              <span>room to grow</span>
            </div>
          </div>

          <div className="auth-quote">
            <div className="quote-line" />
            <span>Consistency compounds. Keep showing up.</span>
          </div>
        </section>

        <section className="auth-card">
          {children}
          <div className="auth-secure">
            <ShieldCheck size={14} /> Your account is protected with secure authentication
          </div>
        </section>
      </div>

      <div className="auth-foot">
        CODESPHERE <span>•</span> BUILT FOR BUILDERS
      </div>
    </div>
  );
}

/**
 * Login form that authenticates via `/api/auth/login` and redirects back
 * to the page the user originally tried to visit (or `/dashboard`).
 */
export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      await login(identifier, password);
      const destination = location.state?.from?.pathname || '/dashboard';
      navigate(destination, { replace: true });
    } catch (err) {
      setError(getApiError(err, 'Unable to sign in.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <div className="auth-heading">
        <span className="eyebrow">WELCOME BACK</span>
        <h2>Sign in to your space</h2>
        <p>Pick up right where your progress left off.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label>
          Email or username
          <input
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="e.g. alex.dev"
            autoComplete="username"
            required
          />
        </label>

        <label>
          Password
          <div className="password-wrap">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </label>

        {error && <div className="form-error">{error}</div>}

        <button className="primary-button auth-submit" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={17} />
        </button>
      </form>

      <div className="auth-switch">
        New to CodeSphere? <Link to="/signup">Create an account</Link>
      </div>
    </AuthShell>
  );
}

/**
 * Registration form that creates a new account via `/api/auth/signup`
 * and redirects to `/login` after success.
 */
export function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setBusy(true);

    try {
      await signup(form.username, form.email, form.password);
      setSuccess('Account created. You can now sign in.');
      setTimeout(() => navigate('/login'), 900);
    } catch (err) {
      setError(getApiError(err, 'Unable to create account.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <div className="auth-heading">
        <span className="eyebrow">START YOUR NEXT CHAPTER</span>
        <h2>Create your account</h2>
        <p>One dashboard for every coding milestone.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label>
          Username
          <input
            name="username"
            value={form.username}
            onChange={handleChange}
            placeholder="Choose a username"
            minLength="3"
            maxLength="30"
            required
          />
        </label>

        <label>
          Email address
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
          />
        </label>

        <label>
          Password
          <div className="password-wrap">
            <input
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={handleChange}
              placeholder="Create a strong password"
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          <small className="field-hint">
            8+ characters with uppercase, lowercase, number and symbol.
          </small>
        </label>

        {error && <div className="form-error">{error}</div>}
        {success && <div className="form-success">{success}</div>}

        <button className="primary-button auth-submit" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'} <ArrowRight size={17} />
        </button>
      </form>

      <div className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </div>
    </AuthShell>
  );
}
