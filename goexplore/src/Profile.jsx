import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { apiRequest } from './services/api';
import './Profile.css';

const formatINR = (num) => `₹${Number(num || 0).toLocaleString('en-IN')}`;

function Profile() {
  const { user, role, isAdmin } = useAuth();
  const [stats, setStats] = useState({ tripsBooked: 0, destinationsVisited: 0, totalSpent: 0 });

  useEffect(() => {
    apiRequest('/bookings/me')
      .then((data) => {
        if (data?.stats) setStats(data.stats);
      })
      .catch(() => {});
  }, []);

  const avatar =
    user?.avatarUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=1e40af&color=fff&size=200`;

  return (
    <div className="profile-page">
      <div className="profile-card">
        <div className="profile-picture">
          <img src={avatar} alt={user?.name || 'Profile'} className="profile-img" />
        </div>

        <span className={`role-pill role-pill-${role.toLowerCase()}`} style={{ marginBottom: 10 }}>
          {role}
        </span>

        <h1 className="profile-name">{user?.name}</h1>
        <p style={{ fontSize: 14, color: '#64748b', marginBottom: 10 }}>{user?.email}</p>

        <p className="welcome-message">
          {user?.bio || 'Exploring the world with GoExplore.'}
        </p>

        <div className="stats-container">
          <div className="stat-box">
            <div className="stat-number">{stats.tripsBooked}</div>
            <div className="stat-label">Trips Booked</div>
          </div>
          <div className="stat-box">
            <div className="stat-number">{stats.destinationsVisited}</div>
            <div className="stat-label">Destinations</div>
          </div>
          <div className="stat-box">
            <div className="stat-number" style={{ fontSize: '1.35rem' }}>
              {formatINR(stats.totalSpent)}
            </div>
            <div className="stat-label">Total Booked</div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 26, flexWrap: 'wrap' }}>
          <Link to="/my-bookings" className="btn-primary-ge">My Bookings</Link>
          {isAdmin && (
            <Link to="/admin" className="btn-accent-ge">Admin Dashboard</Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default Profile;