import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import '../styles/pages.css';

function Contact() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitted(false);
    setSubmitting(true);
    try {
      await apiRequest('/contact', {
        method: 'POST',
        body: { name, email, subject, message },
      });
      setSubmitted(true);
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err.message || 'Could not send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page contact-page">
      <div className="contact-wrapper">
        <div className="contact-header">
          <span className="panel-eyebrow">Support</span>
          <h2>Get in Touch</h2>
          <p>We'd love to hear from you! Reach out to us for any questions, bookings, or travel advice.</p>
        </div>

        <div className="contact-content">
          <div className="contact-info">
            <div className="info-section">
              <h3>Email Us</h3>
              <p>support@goexplore.example</p>
              <p>bookings@goexplore.example</p>
            </div>

            <div className="info-section">
              <h3>Call Us</h3>
              <p>+011 2553 2553</p>
              <p>Mon-Fri: 9AM-6PM EST</p>
            </div>

            <div className="info-section">
              <h3>Visit Us</h3>
              <p>123 Travel Street</p>
              <p>Adventure City, AC 12345</p>
            </div>
          </div>

          <div className="contact-form">
            <h3>Send us a Message</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="contact-name">Name</label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="contact-email">Email</label>
                <input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="contact-subject">Subject</label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="How can we help?"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="contact-message">Message</label>
                <textarea
                  id="contact-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your travel plans or questions..."
                  rows="4"
                  required
                ></textarea>
              </div>
              <button type="submit" className="submit-btn" disabled={submitting}>
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
              {error && <div className="auth-error" style={{ marginTop: 12 }}>{error}</div>}
              {submitted && (
                <div className="form-success-banner" role="status">
                  Thanks for reaching out! Your inquiry has been saved and our Admin team will review it soon.
                </div>
              )}
            </form>
          </div>
        </div>
      </div>

      <footer className="contact-footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>Get in Touch</h4>
            <p>Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.</p>
            <div className="contact-info-footer">
              <p><i className="fas fa-envelope"></i> support@goexplore.example</p>
              <p><i className="fas fa-phone"></i> +011 2553 2553</p>
              <p><i className="fas fa-map-marker-alt"></i> 123 Travel Street, Adventure City</p>
            </div>
          </div>
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/packages">Packages</Link></li>
              <li><Link to="/destinations">Destinations</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/profile">Profile</Link></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Follow Us</h4>
            <p>Stay connected for the latest travel deals, tips, and inspiration!</p>
            <div className="social-links">
              <a href="#facebook" aria-label="Facebook" className="social-link"><i className="fab fa-facebook"></i></a>
              <a href="#twitter" aria-label="Twitter" className="social-link"><i className="fab fa-x-twitter"></i></a>
              <a href="#instagram" aria-label="Instagram" className="social-link"><i className="fab fa-instagram"></i></a>
              <a href="#linkedin" aria-label="LinkedIn" className="social-link"><i className="fab fa-linkedin"></i></a>
              <a href="#youtube" aria-label="YouTube" className="social-link"><i className="fab fa-youtube"></i></a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2026 GoExplore. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default Contact;
