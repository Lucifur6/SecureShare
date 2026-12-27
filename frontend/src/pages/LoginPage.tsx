import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth.ts';
import {
  EyeIcon,
  EyeOffIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
  UserIcon,
} from '../components/Icons.tsx';
import { ThemeToggle } from '../components/ThemeToggle.tsx';

export function LoginPage() {
  const { isAuthenticated, login, register, isLoading, error, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // If already authenticated, redirect to destination or dashboard
  useEffect(() => {
    if (isAuthenticated) {
      const state = location.state as { from?: { pathname: string; search: string } } | undefined;
      const target = state?.from
        ? `${state.from.pathname}${state.from.search}`
        : sessionStorage.getItem('secureshare_intended_path') || '/';
      sessionStorage.removeItem('secureshare_intended_path');
      navigate(target, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setValidationError(null);

    const state = location.state as { from?: { pathname: string; search: string } } | undefined;
    const targetPath = state?.from
      ? `${state.from.pathname}${state.from.search}`
      : sessionStorage.getItem('secureshare_intended_path') || '/';

    if (mode === 'login') {
      if (!identifier.trim() || !password) {
        setValidationError('Please provide your email or username and password.');
        return;
      }
      try {
        await login(identifier.trim(), password, targetPath);
      } catch {
        // Error state handled by AuthContext
      }
    } else {
      if (!name.trim()) {
        setValidationError('Please provide your full name.');
        return;
      }
      if (!email.trim() || !password) {
        setValidationError('Please provide both email and password.');
        return;
      }
      if (password.length < 8) {
        setValidationError('Password must be at least 8 characters long.');
        return;
      }
      try {
        await register(name.trim(), email.trim().toLowerCase(), password, targetPath);
      } catch {
        // Error state handled by AuthContext
      }
    }
  };

  const handleTabSwitch = (newMode: 'login' | 'register') => {
    clearError();
    setValidationError(null);
    setShowPassword(false);
    if (newMode === 'login' && !identifier && email) {
      setIdentifier(email);
    } else if (newMode === 'register' && !email && identifier && identifier.includes('@')) {
      setEmail(identifier);
    }
    setMode(newMode);
  };

  return (
    <div className="login-page">
      <div className="login-shell">
        <section className="login-hero">
          <div className="login-brand-row">
            <div className="login-brand-mark" aria-hidden="true">
              <ShieldCheckIcon size={20} />
            </div>
            <div className="login-brand-copy">
              <span className="login-brand-name">SecureShare</span>
              <span className="login-brand-note">Document control</span>
            </div>
          </div>

          <div className="login-hero-copy">
            <h1 className="login-title">Share documents.<br />Keep control.</h1>
            <p className="login-subtitle">
              Secure document sharing with recipient-bound access, expiry and revocation.
            </p>
          </div>

          <dl className="login-protocol">
            <div className="login-protocol-row">
              <dt>Inspection</dt>
              <dd>Validated, malware scanned and fingerprinted before storage.</dd>
              <span>SHA-256</span>
            </div>
            <div className="login-protocol-row">
              <dt>Access</dt>
              <dd>Recipient-bound grants with expiry and download limits.</dd>
              <span>4 gates</span>
            </div>
            <div className="login-protocol-row">
              <dt>Control</dt>
              <dd>Revoke access at any time. Every change is audited.</dd>
              <span>Revocable</span>
            </div>
          </dl>

          <div className="login-hero-foot">
            <span>SecureShare</span>
            <span>Zero-trust document sharing</span>
          </div>
        </section>

        <section className="login-card">
          <div className="login-card-top">
            <div className="login-card-head">
              <h2>{mode === 'login' ? 'Sign in' : 'Create account'}</h2>
              <p>
                {mode === 'login'
                  ? 'Access your secure document workspace.'
                  : 'Register a local account to share protected documents.'}
              </p>
            </div>
            <ThemeToggle />
          </div>

          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'auth-tab-active' : ''}`}
              onClick={() => handleTabSwitch('login')}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'auth-tab-active' : ''}`}
              onClick={() => handleTabSwitch('register')}
            >
              Create account
            </button>
          </div>

          {(validationError || error) && (
            <div className="alert alert-error" role="alert">
              <ShieldAlertIcon size={18} />
              <span>{validationError || error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label" htmlFor="user-name">
                  Full name
                </label>
                <input
                  id="user-name"
                  type="text"
                  className="input"
                  placeholder="e.g. Alice Cyber"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isLoading}
                  required
                />
              </div>
            )}

            {mode === 'login' ? (
              <div className="form-group">
                <label className="form-label" htmlFor="user-identifier">
                  Email or username
                </label>
                <input
                  id="user-identifier"
                  type="text"
                  className="input"
                  placeholder="Enter your email or username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  disabled={isLoading}
                  required
                  autoComplete="username"
                />
              </div>
            ) : (
              <div className="form-group">
                <label className="form-label" htmlFor="user-email">
                  Email address
                </label>
                <input
                  id="user-email"
                  type="email"
                  className="input"
                  placeholder="name@organization.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  required
                  autoComplete="email"
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="user-password">
                Password
              </label>
              <div className="input-with-icon-wrap">
                <input
                  id="user-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input password-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  required
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  className="input-icon-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
                </button>
              </div>
              {mode === 'register' && (
                <span className="form-hint">
                  Minimum 8 characters with uppercase, lowercase, digit and special character (@$!%*?&amp;#^_-).
                </span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="btn-spinner" />
                  <span>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                </>
              ) : (
                <>
                  <UserIcon size={16} />
                  <span>{mode === 'login' ? 'Sign in' : 'Create account'}</span>
                </>
              )}
            </button>
          </form>

          <p className="login-card-foot">
            Local session protected with Argon2id verification.
          </p>
        </section>
      </div>
    </div>
  );
}
