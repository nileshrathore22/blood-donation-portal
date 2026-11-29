import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { eligibilityInfo, bloodCompatibility, bloodTypes, camps } from '../data/mockData';
import './Home.css';

export default function Home() {
  const [selectedGroup, setSelectedGroup] = useState('O+');
  const compat = bloodCompatibility[selectedGroup];

  const stats = [
    { icon: '🩸', value: '1.2M+', label: 'Units Collected' },
    { icon: '🏥', value: '500+',  label: 'Partner Hospitals' },
    { icon: '👥', value: '85K+',  label: 'Active Donors' },
    { icon: '🏕️', value: '200+',  label: 'Camps Organized' },
  ];

  return (
    <div className="home-page">

      {/* ── Hero Section ── */}
      <section className="hero">
        <div className="hero-bg-orbs">
          <div className="orb orb-1" />
          <div className="orb orb-2" />
          <div className="orb orb-3" />
        </div>
        <div className="container hero-content">
          <div className="hero-badge fade-in-up"><span className="pulse-dot" />  Live Donation Drive Active</div>
          <h1 className="heading-xl hero-title fade-in-up">
            Every Drop <span className="text-gradient">Saves a Life</span><br />
            Be a Hero Today
          </h1>
          <p className="hero-subtitle fade-in-up">
            Join India's largest blood donation network. Connect with donors, find camps near you,
            and track your contribution — all in one place.
          </p>
          <div className="hero-actions fade-in-up">
            <Link to="/directory" className="btn btn-primary btn-lg">🩸 Find Donors</Link>
            <Link to="/campaigns" className="btn btn-outline btn-lg">📅 Join a Camp</Link>
          </div>

          {/* Stats */}
          <div className="hero-stats fade-in-up">
            {stats.map(s => (
              <div key={s.label} className="stat-item">
                <span className="stat-icon">{s.icon}</span>
                <span className="stat-value">{s.value}</span>
                <span className="stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Eligibility Section ── */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="heading-lg">Donation <span className="text-gradient">Eligibility</span></h2>
            <div className="divider" />
            <p className="text-muted">Check if you're eligible to donate blood. Requirements are simple!</p>
          </div>
          <div className="eligibility-grid">
            {eligibilityInfo.map((item, i) => (
              <div key={i} className="card eligibility-card fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="elig-icon">{item.icon}</div>
                <h3 className="heading-sm">{item.title}</h3>
                <p className="text-muted">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Blood Compatibility Section ── */}
      <section className="section section-dark">
        <div className="container">
          <div className="section-header">
            <h2 className="heading-lg">Blood <span className="text-gradient">Compatibility</span></h2>
            <div className="divider" />
            <p className="text-muted">Select your blood group to see donation compatibility</p>
          </div>
          <div className="compat-selector">
            {bloodTypes.map(g => (
              <button key={g} className={`blood-chip ${selectedGroup === g ? 'active' : ''}`}
                onClick={() => setSelectedGroup(g)}>{g}</button>
            ))}
          </div>
          {compat && (
            <div className="compat-results">
              <div className="compat-card card">
                <h3 className="compat-title">✅ <span className="text-gradient">{selectedGroup}</span> can donate to:</h3>
                <div className="compat-chips">
                  {compat.canDonateTo.map(g => <span key={g} className="blood-chip active">{g}</span>)}
                </div>
              </div>
              <div className="compat-card card">
                <h3 className="compat-title">🩸 <span className="text-gradient">{selectedGroup}</span> can receive from:</h3>
                <div className="compat-chips">
                  {compat.canReceiveFrom.map(g => <span key={g} className="blood-chip active">{g}</span>)}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Upcoming Camps ── */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="heading-lg">Upcoming <span className="text-gradient">Camps</span></h2>
            <div className="divider" />
            <p className="text-muted">Find a donation camp near you and register today</p>
          </div>
          <div className="camps-preview grid-3">
            {camps.slice(0, 3).map(camp => {
              const pct = Math.round((camp.registered / camp.slots) * 100);
              return (
                <div key={camp.id} className="card camp-card">
                  <div className="camp-header">
                    <div>
                      <span className="badge badge-red">{camp.city}</span>
                      <h3 className="camp-name">{camp.name}</h3>
                    </div>
                    <span className="camp-date-badge">📅 {new Date(camp.date).toLocaleDateString('en-IN',{day:'numeric',month:'short'})}</span>
                  </div>
                  <p className="camp-org">🏥 {camp.organization}</p>
                  <p className="camp-loc text-muted">📍 {camp.location}</p>
                  <div className="camp-slots">
                    <div className="slots-info">
                      <span>Slots filled</span><span>{pct}%</span>
                    </div>
                    <div className="progress-bar"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
                    <span className="text-muted" style={{fontSize:'0.82rem'}}>{camp.registered}/{camp.slots} registered</span>
                  </div>
                  <Link to="/campaigns" className="btn btn-primary" style={{width:'100%',justifyContent:'center',marginTop:'12px'}}>Register Now</Link>
                </div>
              );
            })}
          </div>
          <div style={{ textAlign: 'center', marginTop: 40 }}>
            <Link to="/campaigns" className="btn btn-outline btn-lg">View All Campaigns →</Link>
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="cta-banner">
        <div className="container cta-inner">
          <div>
            <h2 className="heading-lg">Ready to Save Lives?</h2>
            <p className="text-muted">One donation can save up to 3 lives. Register as a donor today.</p>
          </div>
          <div className="cta-actions">
            <Link to="/requests" className="btn btn-primary btn-lg">Register as Donor 🩸</Link>
            <Link to="/insights" className="btn btn-ghost btn-lg">View AI Insights 🤖</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
