import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { apiRequest } from './services/api';
import './Traveling.css';

const parsePrice = (price) => {
  if (typeof price === 'number') return price;
  return Number(String(price).replace(/,/g, '')) || 0;
};

const formatINR = (amount) => Number(amount || 0).toLocaleString('en-IN');

const Traveling = ({ traveling }) => {
  const { id, name, description, price, priceFormatted, image, rating, location, duration, category, featured } = traveling;
  const numericPrice = parsePrice(price);
  const displayPrice = priceFormatted || formatINR(numericPrice);

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [count, setCount] = useState(1);
  const [showCountControls, setShowCountControls] = useState(false);
  const [isBooked, setIsBooked] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmationMsg, setConfirmationMsg] = useState('');
  const cardRef = useRef(null);

  const incrementCount = () => setCount((prev) => Math.min(20, prev + 1));
  const decrementCount = () => setCount((prev) => (prev > 1 ? prev - 1 : 1));

  const handleBookNow = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/packages' } });
      return;
    }
    setErrorMsg('');
    setIsBooked(false);
    setConfirmationMsg('');
    setCount(1);
    setShowCountControls(true);
  };

  const handleCancel = () => {
    setErrorMsg('');
    setShowCountControls(false);
    setShowCheckout(false);
    setCount(1);
  };

  const handleContinue = () => {
    if (count > 0) {
      setShowCountControls(false);
      setShowCheckout(true);
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const cardNumber = cardRef.current?.value?.replace(/\s+/g, '') || '';
      const booking = await apiRequest('/bookings', {
        method: 'POST',
        body: {
          packageId: id,
          travelers: count,
          cardNumber,
        },
      });
      setConfirmationMsg(
        `Confirmed! ${count} traveler${count > 1 ? 's' : ''} • ₹${formatINR(booking.totalPrice)}`
      );
      setShowCheckout(false);
      setShowCountControls(false);
      setIsBooked(true);
    } catch (err) {
      setErrorMsg(err.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <article className="traveling-card">
      <div className="traveling-image">
        <img src={image} alt={name} loading="lazy" />
        <div className="traveling-badges">
          {featured && <span className="traveling-badge">Featured</span>}
          {category && <span className="traveling-badge traveling-badge-secondary">{category}</span>}
        </div>
      </div>

      <div className="traveling-content">
        <div className="traveling-meta">
          <span className="traveling-location">
            <span className="location-icon" aria-hidden="true">📍</span>
            {location}
          </span>
          {rating && (
            <span className="traveling-rating" aria-label={`Rated ${rating} out of 5`}>
              ★ {rating}.0
            </span>
          )}
        </div>

        <h3 className="traveling-title">{name}</h3>
        <p className="traveling-description">{description}</p>

        {duration && <div className="traveling-duration">{duration}</div>}

        <div className="traveling-divider" />

        <div className="traveling-footer">
          <div className="traveling-price">
            <span className="price-label">Per traveler</span>
            <span className="price-amount">₹{displayPrice}</span>
          </div>

          <div className="book-section">
            {!showCountControls && !showCheckout && !isBooked && (
              <button type="button" className="btn-primary-ge" onClick={handleBookNow}>
                {isAuthenticated ? 'Book Now' : 'Sign in to Book'}
              </button>
            )}

            {showCountControls && !isBooked && (
              <div className="booking-controls">
                <div className="count-controls" aria-label="Number of travelers">
                  <button
                    type="button"
                    className="count-btn"
                    onClick={decrementCount}
                    disabled={count <= 1}
                    aria-label="Decrease travelers"
                  >
                    −
                  </button>
                  <span className="count-display">{count}</span>
                  <button
                    type="button"
                    className="count-btn"
                    onClick={incrementCount}
                    aria-label="Increase travelers"
                  >
                    +
                  </button>
                </div>
                <div className="booking-action-row">
                  <button type="button" className="btn-ghost-ge" onClick={handleCancel}>
                    Cancel
                  </button>
                  <button type="button" className="btn-accent-ge" onClick={handleContinue}>
                    Continue
                  </button>
                </div>
              </div>
            )}

            {isBooked && (
              <button type="button" className="btn-booked-ge" onClick={handleBookNow}>
                ✓ Booked — Book Again
              </button>
            )}
          </div>
        </div>

        {showCheckout && (
          <form onSubmit={handlePayment} className="checkout-form">
            <div className="checkout-summary">
              <span>{count} traveler{count > 1 ? 's' : ''}</span>
              <strong>Total: ₹{formatINR(numericPrice * count)}</strong>
            </div>
            <div className="form-row">
              <label htmlFor={`card-${id}`}>Card Number (simulated)</label>
              <input
                id={`card-${id}`}
                ref={cardRef}
                type="text"
                inputMode="numeric"
                placeholder="1234 5678 9012 3456"
                required
              />
            </div>
            <div className="form-row">
              <label htmlFor={`cvv-${id}`}>CVV</label>
              <input
                id={`cvv-${id}`}
                type="password"
                inputMode="numeric"
                maxLength={4}
                placeholder="123"
                required
              />
            </div>
            {errorMsg && <div className="auth-error" style={{ marginBottom: 8 }}>{errorMsg}</div>}
            <div className="checkout-actions">
              <button type="button" className="btn-ghost-ge" onClick={handleCancel}>
                Cancel
              </button>
              <button type="submit" className="btn-accent-ge" disabled={submitting}>
                {submitting ? 'Booking...' : `Pay ₹${formatINR(numericPrice * count)}`}
              </button>
            </div>
          </form>
        )}

        {isBooked && confirmationMsg && (
          <div className="booking-confirmation" role="status">
            {confirmationMsg} — <Link to="/my-bookings" style={{ color: '#047857', fontWeight: 700, textDecoration: 'underline' }}>View in My Bookings</Link>
          </div>
        )}
      </div>
    </article>
  );
};

export default Traveling;
