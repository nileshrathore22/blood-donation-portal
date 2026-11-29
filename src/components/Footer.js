import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          {/* Brand */}
          <div className="footer-brand">
            <div className="footer-logo">🩸 <span>BloodConnect</span></div>
            <p>Connecting donors with those in need. Every drop counts — save a life today.</p>
            <div className="footer-socials">
              <button className="footer-social-btn" aria-label="Twitter">𝕏</button>
              <button className="footer-social-btn" aria-label="Facebook">f</button>
              <button className="footer-social-btn" aria-label="Instagram">📸</button>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/directory">Donor Directory</Link></li>
              <li><Link to="/requests">Blood Requests</Link></li>
              <li><Link to="/campaigns">Campaigns</Link></li>
              <li><Link to="/insights">AI Insights</Link></li>
            </ul>
          </div>

          {/* Blood Groups */}
          <div className="footer-col">
            <h4>Blood Groups</h4>
            <div className="footer-blood-grid">
              {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(g => (
                <span key={g} className="footer-blood-chip">{g}</span>
              ))}
            </div>
          </div>

          {/* Emergency */}
          <div className="footer-col">
            <h4>Emergency Contact</h4>
            <div className="footer-emergency">
              <p>🚨 Blood Bank Helpline</p>
              <a href="tel:1800112345" className="footer-phone">1800-11-2345</a>
              <p className="footer-hint">Available 24/7 for critical requests</p>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 BloodConnect Portal. Built with ❤️ for humanity.</p>
          <p>Project 33 — Blood Donation & Donor Coordination Portal</p>
        </div>
      </div>
    </footer>
  );
}
