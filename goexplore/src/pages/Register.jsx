import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/auth.css';

function Register() {
  const { register, continueAsGuest } = useAuth();
  const navigate = useNavigate();

  const [accountType, setAccountType] = useState('CLIENT');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminCode, setAdminCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await register({
        name,
        email,
        password,
        accountType,
        adminCode: accountType === 'ADMIN' ? adminCode : undefined,
      });
      navigate(data.role === 'ADMIN' ? '/admin' : '/', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGuest = () => {
    continueAsGuest();
    navigate('/', { replace: true });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="panel-eyebrow">Create Account</span>
          <h1>Join GoExplore</h1>
          <p>Register as a Client or Admin, or explore first as a Guest.</p>
        </div>

        <div className="role-toggle" role="tablist" aria-label="Account type">
          <button
            type="button"
            role="tab"
            aria-selected={accountType === 'CLIENT'}
            className={`role-toggle-btn ${accountType === 'CLIENT' ? 'active' : ''}`}
            onClick={() => {
              setAccountType('CLIENT');
              setError('');
            }}
          >
            Client Account
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={accountType === 'ADMIN'}
            className={`role-toggle-btn ${accountType === 'ADMIN' ? 'active' : ''}`}
            onClick={() => {
              setAccountType('ADMIN');
              setError('');
            }}
          >
            Admin Account
          </button>
        </div>

        {error && <div className="auth-error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-field">
            <label htmlFor="reg-name">Full Name</label>
            <input
              id="reg-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="reg-email">Email</label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="reg-password">Password</label>
            <input
              id="reg-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              minLength={6}
              required
            />
          </div>

          {accountType === 'ADMIN' && (
            <div className="auth-field">
              <label htmlFor="reg-admin-code">Admin Setup Code</label>
              <input
                id="reg-admin-code"
                type="password"
                value={adminCode}
                onChange={(e) => setAdminCode(e.target.value)}
                placeholder="Enter server ADMIN_SETUP_CODE"
                required
              />
              <span className="auth-hint">
                Required so only authorized owners can create Admin accounts.
              </span>
            </div>
          )}

          <button type="submit" className="btn-primary-ge auth-submit-btn" disabled={submitting}>
            {submitting
              ? 'Creating account...'
              : accountType === 'ADMIN'
              ? 'Create Admin Account'
              : 'Create Client Account'}
          </button>
        </form>

        <div className="auth-divider">or</div>

        <button type="button" className="guest-btn" onClick={handleGuest}>
          Join as Guest (View Only)
        </button>

        <div className="auth-footer-link">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}

export default Register;
