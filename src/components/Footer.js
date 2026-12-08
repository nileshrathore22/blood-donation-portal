import React from 'react';
import { Link } from 'react-router-dom';
import { Droplet, PhoneCall, Mail, ShieldCheck, ArrowUpRight } from 'lucide-react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <span className="footer-logo-mark">
                <Droplet size={18} fill="currentColor" />
              </span>
              <span>BloodConnect</span>
            </Link>
            <p className="footer-desc">
              Real-time MERN clinical coordination network connecting verified blood donors, hospitals,
              emergency requests, and AI shortage prediction.
            </p>
            <div className="footer-pill">
              <ShieldCheck size={14} />
              <span>Verified Clinical Donor Network</span>
            </div>
          </div>

          <div className="footer-col">
            <h4>Platform</h4>
            <ul>
              <li><Link to="/">Home &amp; Compatibility</Link></li>
              <li><Link to="/directory">Donor Directory</Link></li>
              <li><Link to="/register">Register as Donor</Link></li>
              <li><Link to="/requests">Blood Requests</Link></li>
              <li><Link to="/campaigns">Donation Campaigns</Link></li>
              <li><Link to="/insights">AI Donation Insights</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Blood Groups</h4>
            <div className="footer-blood-grid">
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => (
                <Link key={g} to={`/directory?group=${encodeURIComponent(g)}`} className="footer-blood-chip">
                  {g}
                </Link>
              ))}
            </div>
            <Link to="/contact" className="footer-support-link">
              <Mail size={14} />
              <span>Contact Support &amp; Inquiries</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="footer-col">
            <h4>Emergency Dispatch</h4>
            <div className="footer-emergency">
              <div className="footer-emg-badge">
                <PhoneCall size={14} />
                <span>24/7 National Helpline</span>
              </div>
              <a href="tel:1800112345" className="footer-phone mono">1800-11-2345</a>
              <p className="footer-hint">Instant email alerts &amp; smart donor matching active around the clock.</p>
              <Link to="/contact" className="btn btn-outline btn-sm" style={{ marginTop: 12, width: '100%' }}>
                Send Emergency Message
              </Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} BloodConnect Clinical Portal. All rights reserved.</p>
          <p className="mono">Project 33 • Full-Stack MERN Architecture</p>
        </div>
      </div>
    </footer>
  );
}
