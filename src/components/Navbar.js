import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navbar.css';

const navLinks = [
  { path: '/',          label: 'Home',         icon: '🏠' },
  { path: '/directory', label: 'Donor Directory', icon: '📋' },
  { path: '/requests',  label: 'Blood Requests',  icon: '🩸' },
  { path: '/campaigns', label: 'Campaigns',       icon: '📅' },
  { path: '/insights',  label: 'AI Insights',     icon: '🤖' },
];

export default function Navbar() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location]);

  return (
    <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="nav-inner">
        {/* Logo */}
        <Link to="/" className="nav-logo">
          <span className="logo-icon">🩸</span>
          <span className="logo-text">BloodConnect</span>
        </Link>

        {/* Desktop Links */}
        <ul className="nav-links">
          {navLinks.map(({ path, label, icon }) => (
            <li key={path}>
              <Link to={path} className={`nav-link ${location.pathname === path ? 'active' : ''}`}>
                <span className="nav-icon">{icon}</span>
                {label}
              </Link>
            </li>
          ))}
        </ul>

        {/* CTA */}
        <div className="nav-cta">
          <Link to="/requests" className="btn btn-primary btn-sm">Donate Now</Link>
        </div>

        {/* Hamburger */}
        <button className={`hamburger ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(!menuOpen)}>
          <span /><span /><span />
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="mobile-menu">
          {navLinks.map(({ path, label, icon }) => (
            <Link key={path} to={path} className={`mobile-link ${location.pathname === path ? 'active' : ''}`}>
              <span>{icon}</span> {label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
