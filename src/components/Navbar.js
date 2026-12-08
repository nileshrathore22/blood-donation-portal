import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Droplet,
  Home,
  Users,
  HeartPulse,
  CalendarDays,
  Sparkles,
  Mail,
  UserPlus,
  Menu,
  X,
} from 'lucide-react';
import './Navbar.css';

const navLinks = [
  { path: '/', label: 'Home', Icon: Home },
  { path: '/directory', label: 'Directory', Icon: Users },
  { path: '/requests', label: 'Requests', Icon: HeartPulse },
  { path: '/campaigns', label: 'Campaigns', Icon: CalendarDays },
  { path: '/insights', label: 'AI Insights', Icon: Sparkles },
  { path: '/contact', label: 'Contact', Icon: Mail },
];

export default function Navbar() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  return (
    <header className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="nav-inner">
        <Link to="/" className="nav-logo">
          <span className="logo-mark">
            <Droplet size={18} strokeWidth={2.4} fill="currentColor" />
          </span>
          <div className="logo-stack">
            <span className="logo-text">BloodConnect</span>
            <span className="logo-sub">CLINICAL NETWORK</span>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {navLinks.map(({ path, label, Icon }) => {
            const active = location.pathname === path;
            return (
              <Link key={path} to={path} className={`nav-link ${active ? 'active' : ''}`}>
                <Icon size={15} strokeWidth={2} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="nav-cta">
          <Link to="/register" className="btn btn-primary btn-sm nav-register-btn">
            <UserPlus size={15} strokeWidth={2.2} />
            <span>Register as Donor</span>
          </Link>
        </div>

        <button
          className="hamburger"
          aria-label="Toggle menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {menuOpen && (
        <div className="mobile-menu">
          {navLinks.map(({ path, label, Icon }) => (
            <Link
              key={path}
              to={path}
              className={`mobile-link ${location.pathname === path ? 'active' : ''}`}
            >
              <Icon size={17} />
              <span>{label}</span>
            </Link>
          ))}
          <Link to="/register" className="btn btn-primary" style={{ marginTop: 8 }}>
            <UserPlus size={16} />
            <span>Register as Donor</span>
          </Link>
        </div>
      )}
    </header>
  );
}
