import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/auth.css';

function ProtectedRoute({ allowedRoles, children }) {
  const { role, isLoading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="auth-guard-page">
        <div className="auth-guard-card">
          <h3>Checking access...</h3>
          <p>Please wait while we verify your session.</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return (
      <div className="auth-guard-page">
        <div className="auth-guard-card">
          <span className="role-pill role-pill-client">{role}</span>
          <h2>Access Restricted</h2>
          <p>
            This section requires <strong>{allowedRoles.join(' or ')}</strong> permissions.
            Your current account role is <strong>{role}</strong>.
          </p>
          <div className="auth-guard-actions">
            <Link to="/" className="btn-primary-ge">Back to Home</Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
