import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import './Navbar.css';
import myImage from './assets/GoExplore_logo.png';

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, role, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const closeMenu = () => setIsOpen(false);

  const handleLogout = async () => {
    await logout();
    closeMenu();
    navigate('/', { replace: true });
  };

  return (
    <nav className="navbar" aria-label="Primary navigation">
      <Link to="/" className="navbar-brand-link" onClick={closeMenu} aria-label="GoExplore Home">
        <img className="navbar-logo" src={myImage} alt="GoExplore Logo" />
      </Link>

      <button
        type="button"
        className="menu-icon"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={isOpen}
      >
        {isOpen ? '✕' : '☰'}
      </button>

      <ul className={`navbar-links ${isOpen ? 'active' : ''}`}>
        <li>
          <NavLink to="/" end onClick={closeMenu}>
            Home
          </NavLink>
        </li>
        <li>
          <NavLink to="/packages" onClick={closeMenu}>
            Packages
          </NavLink>
        </li>
        <li>
          <NavLink to="/destinations" onClick={closeMenu}>
            Destinations
          </NavLink>
        </li>
        <li>
          <NavLink to="/contact" onClick={closeMenu}>
            Contact
          </NavLink>
        </li>

        {isAuthenticated && (
          <li>
            <NavLink to="/my-bookings" onClick={closeMenu}>
              My Bookings
            </NavLink>
          </li>
        )}

        {isAdmin && (
          <li>
            <NavLink to="/admin" className="navbar-admin-link" onClick={closeMenu}>
              Admin
            </NavLink>
          </li>
        )}

        <li className="navbar-role-slot">
          <span className={`role-pill role-pill-${role.toLowerCase()}`}>
            {role === 'GUEST' ? 'Guest' : role === 'ADMIN' ? 'Admin' : 'Client'}
          </span>
        </li>

        {isAuthenticated ? (
          <>
            <li>
              <NavLink to="/profile" onClick={closeMenu}>
                {user?.name?.split(' ')[0] || 'Profile'}
              </NavLink>
            </li>
            <li>
              <button type="button" className="navbar-logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </li>
          </>
        ) : (
          <li>
            <NavLink to="/login" className="navbar-profile-link" onClick={closeMenu}>
              Sign In
            </NavLink>
          </li>
        )}
      </ul>
    </nav>
  );
}

export default Navbar;