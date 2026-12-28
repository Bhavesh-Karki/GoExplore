import React, { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useDestinations } from '../context/DestinationsContext';
import '../styles/auth.css';

const formatINR = (num) => `₹${Number(num || 0).toLocaleString('en-IN')}`;

const emptyTripForm = {
  name: '',
  location: '',
  category: 'Beach',
  duration: '5 Days / 4 Nights',
  price: '',
  rating: '5',
  image: '',
  description: '',
  featured: false,
};

function AdminDashboard() {
  const { user: currentUser } = useAuth();
  const { refreshDestinations } = useDestinations();

  const [tab, setTab] = useState('packages');
  const [packages, setPackages] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [users, setUsers] = useState([]);

  const [tripForm, setTripForm] = useState(emptyTripForm);
  const [editingTripId, setEditingTripId] = useState(null);
  const [destForm, setDestForm] = useState({ name: '', flag: '🌍', popular: false });

  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const loadAll = useCallback(async () => {
    setError('');
    try {
      const [pkgData, destData, bookingData, inquiryData, userData] = await Promise.all([
        apiRequest('/packages?includeInactive=true'),
        apiRequest('/destinations'),
        apiRequest('/bookings'),
        apiRequest('/contact'),
        apiRequest('/users'),
      ]);
      setPackages(pkgData || []);
      setDestinations(destData || []);
      setBookings(bookingData || []);
      setInquiries(inquiryData || []);
      setUsers(userData || []);
    } catch (err) {
      setError(err.message || 'Failed to load admin data.');
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const flashNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3500);
  };

  const handleTripSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...tripForm,
        price: Number(tripForm.price),
        rating: Number(tripForm.rating),
      };
      if (editingTripId) {
        await apiRequest(`/packages/${editingTripId}`, { method: 'PATCH', body: payload });
        flashNotice('Trip updated successfully.');
      } else {
        await apiRequest('/packages', { method: 'POST', body: payload });
        flashNotice('New trip added successfully.');
      }
      setTripForm(emptyTripForm);
      setEditingTripId(null);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEditTrip = (pkg) => {
    setEditingTripId(pkg.id);
    setTripForm({
      name: pkg.name,
      location: pkg.location,
      category: pkg.category,
      duration: pkg.duration,
      price: String(pkg.price),
      rating: String(pkg.rating),
      image: pkg.image,
      description: pkg.description,
      featured: pkg.featured,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteTrip = async (id) => {
    setError('');
    try {
      const res = await apiRequest(`/packages/${id}`, { method: 'DELETE' });
      flashNotice(res.message || 'Trip removed.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleFeatured = async (pkg) => {
    try {
      await apiRequest(`/packages/${pkg.id}`, {
        method: 'PATCH',
        body: { featured: !pkg.featured },
      });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddDestination = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/destinations', { method: 'POST', body: destForm });
      setDestForm({ name: '', flag: '🌍', popular: false });
      flashNotice('Destination added.');
      await loadAll();
      await refreshDestinations();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleTogglePopular = async (d) => {
    try {
      await apiRequest(`/destinations/${d.id}`, {
        method: 'PATCH',
        body: { popular: !d.popular },
      });
      await loadAll();
      await refreshDestinations();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteDestination = async (id) => {
    try {
      await apiRequest(`/destinations/${id}`, { method: 'DELETE' });
      flashNotice('Destination deleted.');
      await loadAll();
      await refreshDestinations();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleBookingStatus = async (id, status) => {
    try {
      await apiRequest(`/bookings/${id}/status`, { method: 'PATCH', body: { status } });
      flashNotice(`Booking marked ${status}.`);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleInquiryStatus = async (id, status) => {
    try {
      await apiRequest(`/contact/${id}`, { method: 'PATCH', body: { status } });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteInquiry = async (id) => {
    try {
      await apiRequest(`/contact/${id}`, { method: 'DELETE' });
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRoleChange = async (userId, role) => {
    setError('');
    try {
      await apiRequest(`/users/${userId}/role`, { method: 'PATCH', body: { role } });
      flashNotice(`User role updated to ${role}.`);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const totalRevenue = bookings
    .filter((b) => b.status === 'CONFIRMED')
    .reduce((sum, b) => sum + b.totalPrice, 0);

  return (
    <div className="workspace-page">
      <div className="workspace-container">
        <div className="workspace-header">
          <div>
            <span className="role-pill role-pill-admin">Admin Access</span>
            <h1>Admin Dashboard</h1>
            <p>Add trips, manage destinations, bookings, customer inquiries, and user roles.</p>
          </div>
        </div>

        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Active Trips</div>
            <div className="kpi-value">{packages.filter((p) => p.isActive).length}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Destinations</div>
            <div className="kpi-value">{destinations.length}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Total Bookings</div>
            <div className="kpi-value">{bookings.length}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Confirmed Revenue</div>
            <div className="kpi-value">{formatINR(totalRevenue)}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Registered Users</div>
            <div className="kpi-value">{users.length}</div>
          </div>
        </div>

        {notice && <div className="auth-success" role="status">{notice}</div>}
        {error && <div className="auth-error" role="alert">{error}</div>}

        <div className="admin-tabs" role="tablist">
          {[
            ['packages', `Trips (${packages.length})`],
            ['destinations', `Destinations (${destinations.length})`],
            ['bookings', `Bookings (${bookings.length})`],
            ['inquiries', `Inquiries (${inquiries.length})`],
            ['users', `Users (${users.length})`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`admin-tab-btn ${tab === key ? 'active' : ''}`}
              onClick={() => setTab(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'packages' && (
          <>
            <div className="panel-card">
              <h3>{editingTripId ? 'Edit Trip Package' : 'Add New Trip Package'}</h3>
              <form onSubmit={handleTripSubmit}>
                <div className="admin-form-grid">
                  <div className="auth-field">
                    <label>Trip Name</label>
                    <input
                      value={tripForm.name}
                      onChange={(e) => setTripForm({ ...tripForm, name: e.target.value })}
                      placeholder="e.g. Ladakh Mountain Escape"
                      required
                    />
                  </div>
                  <div className="auth-field">
                    <label>Location</label>
                    <input
                      value={tripForm.location}
                      onChange={(e) => setTripForm({ ...tripForm, location: e.target.value })}
                      placeholder="e.g. Leh, India"
                      required
                    />
                  </div>
                  <div className="auth-field">
                    <label>Category</label>
                    <select
                      value={tripForm.category}
                      onChange={(e) => setTripForm({ ...tripForm, category: e.target.value })}
                    >
                      <option>Beach</option>
                      <option>Adventure</option>
                      <option>City</option>
                      <option>Culture</option>
                      <option>Wildlife</option>
                      <option>Luxury</option>
                    </select>
                  </div>
                  <div className="auth-field">
                    <label>Duration</label>
                    <input
                      value={tripForm.duration}
                      onChange={(e) => setTripForm({ ...tripForm, duration: e.target.value })}
                      placeholder="e.g. 6 Days / 5 Nights"
                      required
                    />
                  </div>
                  <div className="auth-field">
                    <label>Price (₹ INR)</label>
                    <input
                      type="number"
                      min="1"
                      value={tripForm.price}
                      onChange={(e) => setTripForm({ ...tripForm, price: e.target.value })}
                      placeholder="e.g. 85000"
                      required
                    />
                  </div>
                  <div className="auth-field">
                    <label>Rating (1–5)</label>
                    <select
                      value={tripForm.rating}
                      onChange={(e) => setTripForm({ ...tripForm, rating: e.target.value })}
                    >
                      <option value="5">5 Stars</option>
                      <option value="4">4 Stars</option>
                      <option value="3">3 Stars</option>
                    </select>
                  </div>
                  <div className="auth-field admin-form-full">
                    <label>Image URL (optional)</label>
                    <input
                      type="url"
                      value={tripForm.image}
                      onChange={(e) => setTripForm({ ...tripForm, image: e.target.value })}
                      placeholder="https://images.unsplash.com/..."
                    />
                  </div>
                  <div className="auth-field admin-form-full">
                    <label>Description</label>
                    <textarea
                      rows="2"
                      value={tripForm.description}
                      onChange={(e) => setTripForm({ ...tripForm, description: e.target.value })}
                      placeholder="Describe highlights, stays, and experiences..."
                      required
                    />
                  </div>
                </div>

                <label className="admin-checkbox-row">
                  <input
                    type="checkbox"
                    checked={tripForm.featured}
                    onChange={(e) => setTripForm({ ...tripForm, featured: e.target.checked })}
                  />
                  Show in Featured Packages on Home page
                </label>

                <div className="admin-form-actions">
                  <button type="submit" className="btn-primary-ge">
                    {editingTripId ? 'Save Changes' : '+ Add Trip'}
                  </button>
                  {editingTripId && (
                    <button
                      type="button"
                      className="btn-ghost-ge"
                      onClick={() => {
                        setEditingTripId(null);
                        setTripForm(emptyTripForm);
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="panel-card">
              <h3>All Packages</h3>
              <div className="table-scroll">
                <table className="ge-table">
                  <thead>
                    <tr>
                      <th>Trip</th>
                      <th>Category</th>
                      <th>Duration</th>
                      <th>Price</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {packages.map((pkg) => (
                      <tr key={pkg.id}>
                        <td>
                          <strong>{pkg.name}</strong>
                          <div style={{ fontSize: 12, color: '#64748b' }}>{pkg.location}</div>
                        </td>
                        <td>{pkg.category}</td>
                        <td>{pkg.duration}</td>
                        <td>{formatINR(pkg.price)}</td>
                        <td>
                          {!pkg.isActive ? (
                            <span className="status-pill status-cancelled">Archived</span>
                          ) : pkg.featured ? (
                            <span className="status-pill status-confirmed">Featured</span>
                          ) : (
                            <span className="role-pill role-pill-guest">Active</span>
                          )}
                        </td>
                        <td>
                          <div className="table-actions">
                            <button type="button" className="btn-sm-ge" onClick={() => handleEditTrip(pkg)}>
                              Edit
                            </button>
                            <button type="button" className="btn-sm-ge" onClick={() => handleToggleFeatured(pkg)}>
                              {pkg.featured ? 'Unfeature' : 'Feature'}
                            </button>
                            <button
                              type="button"
                              className="btn-sm-ge btn-danger-sm"
                              onClick={() => handleDeleteTrip(pkg.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {tab === 'destinations' && (
          <>
            <div className="panel-card">
              <h3>Add Destination</h3>
              <form onSubmit={handleAddDestination}>
                <div className="admin-form-grid">
                  <div className="auth-field">
                    <label>Destination Name</label>
                    <input
                      value={destForm.name}
                      onChange={(e) => setDestForm({ ...destForm, name: e.target.value })}
                      placeholder="e.g. Iceland"
                      required
                    />
                  </div>
                  <div className="auth-field">
                    <label>Flag Emoji</label>
                    <input
                      value={destForm.flag}
                      onChange={(e) => setDestForm({ ...destForm, flag: e.target.value })}
                      placeholder="🇮🇸"
                      required
                    />
                  </div>
                </div>
                <label className="admin-checkbox-row">
                  <input
                    type="checkbox"
                    checked={destForm.popular}
                    onChange={(e) => setDestForm({ ...destForm, popular: e.target.checked })}
                  />
                  Mark as Popular destination
                </label>
                <div className="admin-form-actions">
                  <button type="submit" className="btn-primary-ge">+ Add Destination</button>
                </div>
              </form>
            </div>

            <div className="panel-card">
              <h3>Destinations List</h3>
              <div className="table-scroll">
                <table className="ge-table">
                  <thead>
                    <tr>
                      <th>Flag</th>
                      <th>Name</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {destinations.map((d) => (
                      <tr key={d.id}>
                        <td style={{ fontSize: 22 }}>{d.flag}</td>
                        <td><strong>{d.name}</strong></td>
                        <td>
                          {d.popular ? (
                            <span className="status-pill status-pending">Popular</span>
                          ) : (
                            <span className="role-pill role-pill-guest">Standard</span>
                          )}
                        </td>
                        <td>
                          <div className="table-actions">
                            <button type="button" className="btn-sm-ge" onClick={() => handleTogglePopular(d)}>
                              {d.popular ? 'Remove Popular' : 'Mark Popular'}
                            </button>
                            <button
                              type="button"
                              className="btn-sm-ge btn-danger-sm"
                              onClick={() => handleDeleteDestination(d.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {tab === 'bookings' && (
          <div className="panel-card">
            <h3>All Customer Bookings</h3>
            <div className="table-scroll">
              <table className="ge-table">
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Trip</th>
                    <th>Travelers</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.length === 0 ? (
                    <tr><td colSpan="6" style={{ textAlign: 'center', color: '#64748b' }}>No bookings yet.</td></tr>
                  ) : (
                    bookings.map((b) => (
                      <tr key={b.id}>
                        <td>
                          <strong>{b.user?.name}</strong>
                          <div style={{ fontSize: 12, color: '#64748b' }}>{b.user?.email}</div>
                        </td>
                        <td>{b.package?.name}</td>
                        <td>{b.travelers}</td>
                        <td><strong>{formatINR(b.totalPrice)}</strong></td>
                        <td>
                          <span className={`status-pill status-${b.status.toLowerCase()}`}>{b.status}</span>
                        </td>
                        <td>
                          <div className="table-actions">
                            {b.status !== 'CONFIRMED' && (
                              <button
                                type="button"
                                className="btn-sm-ge btn-success-sm"
                                onClick={() => handleBookingStatus(b.id, 'CONFIRMED')}
                              >
                                Confirm
                              </button>
                            )}
                            {b.status !== 'CANCELLED' && (
                              <button
                                type="button"
                                className="btn-sm-ge btn-danger-sm"
                                onClick={() => handleBookingStatus(b.id, 'CANCELLED')}
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'inquiries' && (
          <div className="panel-card">
            <h3>Contact Form Inquiries</h3>
            <div className="table-scroll">
              <table className="ge-table">
                <thead>
                  <tr>
                    <th>Sender</th>
                    <th>Subject & Message</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {inquiries.length === 0 ? (
                    <tr><td colSpan="4" style={{ textAlign: 'center', color: '#64748b' }}>No inquiries yet.</td></tr>
                  ) : (
                    inquiries.map((inq) => (
                      <tr key={inq.id}>
                        <td>
                          <strong>{inq.name}</strong>
                          <div style={{ fontSize: 12, color: '#64748b' }}>{inq.email}</div>
                        </td>
                        <td>
                          <strong>{inq.subject}</strong>
                          <div style={{ fontSize: 13, color: '#475569' }}>{inq.message}</div>
                        </td>
                        <td>
                          <span className={`status-pill status-${inq.status.toLowerCase()}`}>{inq.status}</span>
                        </td>
                        <td>
                          <div className="table-actions">
                            <button
                              type="button"
                              className="btn-sm-ge btn-success-sm"
                              onClick={() =>
                                handleInquiryStatus(inq.id, inq.status === 'OPEN' ? 'RESOLVED' : 'OPEN')
                              }
                            >
                              {inq.status === 'OPEN' ? 'Resolve' : 'Reopen'}
                            </button>
                            <button
                              type="button"
                              className="btn-sm-ge btn-danger-sm"
                              onClick={() => handleDeleteInquiry(inq.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="panel-card">
            <h3>Registered Accounts & Role Access</h3>
            <div className="table-scroll">
              <table className="ge-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Bookings</th>
                    <th>Role</th>
                    <th>Change Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td><strong>{u.name}</strong></td>
                      <td>{u.email}</td>
                      <td>{u._count?.bookings ?? 0}</td>
                      <td>
                        <span className={`role-pill role-pill-${u.role.toLowerCase()}`}>{u.role}</span>
                      </td>
                      <td>
                        {u.id === currentUser?.id ? (
                          <span style={{ fontSize: 12, color: '#64748b' }}>Current user</span>
                        ) : (
                          <button
                            type="button"
                            className="btn-sm-ge"
                            onClick={() => handleRoleChange(u.id, u.role === 'ADMIN' ? 'CLIENT' : 'ADMIN')}
                          >
                            Make {u.role === 'ADMIN' ? 'Client' : 'Admin'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
