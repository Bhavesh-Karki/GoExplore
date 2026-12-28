import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/auth.css';

function Login() {
  const { login, continueAsGuest } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await login({ email, password });
      if (redirectTo) {
        navigate(redirectTo, { replace: true });
      } else if (data.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGuest = () => {
    continueAsGuest();
    navigate('/', { replace: true });
  };

  const fillDemo = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="panel-eyebrow">Welcome Back</span>
          <h1>Sign in to GoExplore</h1>
          <p>Log in as an Admin or Client, or browse as a Guest.</p>
        </div>

        {error && <div className="auth-error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="btn-primary-ge auth-submit-btn" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-divider">or</div>

        <button type="button" className="guest-btn" onClick={handleGuest}>
          Continue as Guest (View Only)
        </button>

        <div className="auth-footer-link">
          Don't have an account? <Link to="/register">Create an account</Link>
        </div>

        <div className="demo-creds-box">
          <div className="demo-creds-title">Seeded Demo Accounts</div>
          <div>Admin: <code>admin@goexplore.example</code> / <code>Admin@123</code></div>
          <div>Client: <code>client@goexplore.example</code> / <code>Client@123</code></div>
          <div className="demo-creds-actions">
            <button
              type="button"
              className="demo-fill-btn"
              onClick={() => fillDemo('admin@goexplore.example', 'Admin@123')}
            >
              Fill Admin
            </button>
            <button
              type="button"
              className="demo-fill-btn"
              onClick={() => fillDemo('client@goexplore.example', 'Client@123')}
            >
              Fill Client
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
