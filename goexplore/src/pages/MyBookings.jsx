import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../services/api';
import '../styles/auth.css';

const formatINR = (num) => `₹${Number(num || 0).toLocaleString('en-IN')}`;

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({ tripsBooked: 0, destinationsVisited: 0, totalSpent: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/bookings/me');
      setBookings(data.bookings || []);
      setStats(data.stats || { tripsBooked: 0, destinationsVisited: 0, totalSpent: 0 });
    } catch (err) {
      setError(err.message || 'Could not load bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async (id) => {
    try {
      await apiRequest(`/bookings/${id}/cancel`, { method: 'PATCH' });
      await loadBookings();
    } catch (err) {
      setError(err.message || 'Could not cancel booking.');
    }
  };

  return (
    <div className="workspace-page">
      <div className="workspace-container">
        <div className="workspace-header">
          <div>
            <span className="panel-eyebrow">My Account</span>
            <h1>My Bookings</h1>
            <p>Track all trips you have booked with GoExplore.</p>
          </div>
          <Link to="/packages" className="btn-primary-ge">Explore Packages →</Link>
        </div>

        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Active Trips</div>
            <div className="kpi-value">{stats.tripsBooked}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Destinations</div>
            <div className="kpi-value">{stats.destinationsVisited}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Total Booked</div>
            <div className="kpi-value">{formatINR(stats.totalSpent)}</div>
          </div>
        </div>

        {error && <div className="auth-error">{error}</div>}

        {loading ? (
          <div className="panel-card"><p>Loading your bookings...</p></div>
        ) : bookings.length === 0 ? (
          <div className="panel-card" style={{ textAlign: 'center', padding: '44px 24px' }}>
            <h3>No bookings yet</h3>
            <p style={{ color: '#475569', marginBottom: 18 }}>
              Browse our curated travel packages and book your first adventure.
            </p>
            <Link to="/packages" className="btn-primary-ge">Browse Packages</Link>
          </div>
        ) : (
          <div className="bookings-list">
            {bookings.map((b) => (
              <div key={b.id} className="booking-item-card">
                <img
                  className="booking-item-img"
                  src={b.package?.image}
                  alt={b.package?.name || 'Travel package'}
                />
                <div className="booking-item-body">
                  <span className={`status-pill status-${b.status.toLowerCase()}`}>{b.status}</span>
                  <h3>{b.package?.name}</h3>
                  <div className="booking-item-meta">
                    <span>📍 {b.package?.location}</span>
                    <span>{b.package?.duration}</span>
                    <span>{b.travelers} traveler{b.travelers > 1 ? 's' : ''}</span>
                    {b.cardLast4 && <span>Card ••{b.cardLast4}</span>}
                    <span>{new Date(b.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="booking-item-side">
                  <div className="booking-total-price">{formatINR(b.totalPrice)}</div>
                  {b.status !== 'CANCELLED' && (
                    <button
                      type="button"
                      className="btn-sm-ge btn-danger-sm"
                      onClick={() => handleCancel(b.id)}
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyBookings;
