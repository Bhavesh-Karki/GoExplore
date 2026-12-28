import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Traveling from './Traveling';
import { apiRequest } from './services/api';
import { travelPackages as fallbackPackages } from './data/packages';
import './TravelingPanel.css';

const TravelingPanel = () => {
  const navigate = useNavigate();
  const [featuredPackages, setFeaturedPackages] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest('/packages')
      .then((data) => {
        if (!active) return;
        setTotalCount(data.length);
        setFeaturedPackages(data.filter((pkg) => pkg.featured));
      })
      .catch(() => {
        if (!active) return;
        setTotalCount(fallbackPackages.length);
        setFeaturedPackages(fallbackPackages.filter((pkg) => pkg.featured));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="traveling-panel">
      <div className="panel-header">
        <span className="panel-eyebrow">Curated Trips</span>
        <h2>Featured Travel Packages</h2>
        <p>Handpicked destinations designed for effortless planning and unforgettable memories.</p>
      </div>

      {loading ? (
        <p style={{ textAlign: 'center', color: '#64748b' }}>Loading packages...</p>
      ) : (
        <div className="travelings-grid">
          {featuredPackages.map((traveling) => (
            <Traveling key={traveling.id} traveling={traveling} />
          ))}
        </div>
      )}

      <div className="panel-footer">
        <button
          type="button"
          className="view-all-button"
          onClick={() => navigate('/packages')}
        >
          <span>View All Packages ({totalCount})</span>
          <span className="view-all-arrow" aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
};

export default TravelingPanel;
