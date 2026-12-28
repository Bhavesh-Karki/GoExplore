import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Traveling from '../Traveling';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { packageCategories, travelPackages as fallbackPackages } from '../data/packages';
import '../TravelingPanel.css';
import '../styles/pages.css';

function Packages() {
  const { isGuest, isAdmin } = useAuth();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    let active = true;
    apiRequest('/packages')
      .then((data) => {
        if (active) setPackages(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setPackages(fallbackPackages);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredPackages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = packages.filter((pkg) => {
      const matchesCategory = selectedCategory === 'All' || pkg.category === selectedCategory;
      const matchesQuery =
        !q ||
        pkg.name.toLowerCase().includes(q) ||
        pkg.location.toLowerCase().includes(q) ||
        pkg.description.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return Number(b.featured) - Number(a.featured);
    });
  }, [packages, selectedCategory, searchQuery, sortBy]);

  const handleReset = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setSortBy('featured');
  };

  return (
    <div className="packages-page-shell">
      <div className="packages-hero">
        <span className="panel-eyebrow">All Packages</span>
        <h1>Find Your Next Adventure</h1>
        <p>Browse all {packages.length} curated travel packages across the globe.</p>
        {isGuest && (
          <p style={{ marginTop: 10, fontSize: 14, color: '#1e40af' }}>
            Viewing as <strong>Guest</strong> (read-only).{' '}
            <Link to="/login" style={{ fontWeight: 700, textDecoration: 'underline' }}>
              Sign in or register
            </Link>{' '}
            to book trips and use the AI chatbot.
          </p>
        )}
        {isAdmin && (
          <p style={{ marginTop: 10 }}>
            <Link to="/admin" className="btn-primary-ge" style={{ display: 'inline-block', padding: '8px 16px' }}>
              + Manage Trips in Admin Dashboard
            </Link>
          </p>
        )}
      </div>

      <div className="packages-toolbar">
        <div className="packages-search-group">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search destination, package, or experience..."
            className="packages-search-input"
            aria-label="Search travel packages"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="packages-sort-select"
            aria-label="Sort packages"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        <div className="packages-filter-chips" role="group" aria-label="Filter by category">
          {packageCategories.map((category) => (
            <button
              key={category}
              type="button"
              className={`filter-chip ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="packages-results-meta">
        Showing <strong>{filteredPackages.length}</strong> of {packages.length} packages
      </div>

      {loading ? (
        <div className="packages-empty"><h3>Loading packages...</h3></div>
      ) : filteredPackages.length > 0 ? (
        <div className="travelings-grid">
          {filteredPackages.map((pkg) => (
            <Traveling key={pkg.id} traveling={pkg} />
          ))}
        </div>
      ) : (
        <div className="packages-empty">
          <h3>No matching packages found</h3>
          <p>Try a different search term or clear your category filter.</p>
          <button type="button" className="btn-primary-ge" onClick={handleReset}>
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}

export default Packages;
