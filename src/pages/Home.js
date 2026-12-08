import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Droplet,
  HeartHandshake,
  MapPin,
  Scale,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
  Zap,
} from 'lucide-react';
import api from '../services/api';
import { bloodCompatibility, bloodTypes, eligibilityInfo } from '../data/mockData';
import './Home.css';

const eligibilityIcons = {
  age: Calendar,
  weight: Scale,
  hemoglobin: Activity,
  health: Stethoscope,
  interval: Clock,
  lifestyle: ShieldCheck,
};

export default function Home() {
  const [selectedGroup, setSelectedGroup] = useState('O+');
  const [compatMatrix, setCompatMatrix] = useState(bloodCompatibility);
  const [groupsList, setGroupsList] = useState(bloodTypes);
  const [eligList, setEligList] = useState(
    eligibilityInfo.map((e, i) => ({
      key: ['age', 'weight', 'hemoglobin', 'health', 'interval', 'lifestyle'][i] || 'age',
      title: e.title,
      desc: e.desc,
      metric: e.desc,
    }))
  );
  const [camps, setCamps] = useState([]);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      try {
        const [configRes, campRes, aiRes] = await Promise.all([
          api.getFormConfig(),
          api.getCampaigns(),
          api.getAIInsights(),
        ]);
        if (!active) return;
        if (configRes.bloodCompatibility) setCompatMatrix(configRes.bloodCompatibility);
        if (configRes.bloodTypes) setGroupsList(configRes.bloodTypes);
        if (configRes.eligibilityInfo) setEligList(configRes.eligibilityInfo);
        setCamps(campRes.campaigns || []);
        setInsights(aiRes);
      } catch (err) {
        console.warn('Home API preload note:', err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const compat = compatMatrix[selectedGroup] || bloodCompatibility[selectedGroup];
  const totals = insights?.totals || { donors: 12, availableDonors: 9, requests: 5, openUnits: 9, campaigns: 5 };
  const coverage = insights?.kpis?.supplyCoverage ?? 87;
  const topAlert = insights?.aiObservations?.[0];

  return (
    <div className="home-page">
      {/* ─── 4K Bento Hero ─── */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-left fade-in-up">
            <div className="eyebrow">
              <span className="pulse-dot" />
              <span>Live MongoDB Atlas • AI Donor Coordination</span>
            </div>
            <h1 className="heading-xl hero-title">
              Precision Blood <br />
              <span className="text-gradient">Coordination</span> That <br />
              Saves Lives Fast
            </h1>
            <p className="hero-subtitle">
              Real-time donor directory, dynamic registration backed by MongoDB, automated SMTP
              emergency alerts, and intelligent ABO/Rh matching built for modern hospital response.
            </p>

            <div className="hero-actions">
              <Link to="/register" className="btn btn-primary btn-lg">
                <HeartHandshake size={18} />
                <span>Register as Donor</span>
              </Link>
              <Link to="/directory" className="btn btn-outline btn-lg">
                <Users size={18} />
                <span>Explore Donors</span>
              </Link>
              <Link to="/requests" className="btn btn-ghost btn-lg">
                <span>Emergency Request</span>
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="hero-trust-row">
              <span><CheckCircle2 size={15} /> Instant SMTP Email Alerts</span>
              <span><CheckCircle2 size={15} /> AI Match Scoring</span>
              <span><CheckCircle2 size={15} /> Live MongoDB Persistence</span>
            </div>
          </div>

          {/* Right: 4K Clinical Command Telemetry Card */}
          <div className="hero-right fade-in-up" style={{ animationDelay: '0.12s' }}>
            <div className="telemetry-panel glass-card">
              <div className="telemetry-head">
                <div className="telemetry-title">
                  <Activity size={16} className="text-red" />
                  <span>LIVE NETWORK TELEMETRY</span>
                </div>
                <span className="badge badge-green">● Online</span>
              </div>

              {/* Animated SVG ECG Heartbeat */}
              <div className="ecg-box">
                <svg viewBox="0 0 420 76" className="ecg-svg" preserveAspectRatio="none">
                  <path
                    d="M0,42 L70,42 L85,42 L95,22 L106,62 L118,12 L130,54 L140,42 L205,42 L220,42 L230,26 L240,56 L252,16 L264,52 L274,42 L420,42"
                    fill="none"
                    stroke="url(#ecgGrad)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <defs>
                    <linearGradient id="ecgGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="rgba(244,63,94,0.15)" />
                      <stop offset="50%" stopColor="#f43f5e" />
                      <stop offset="100%" stopColor="#fb923c" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="ecg-caption mono">AI DEMAND MONITOR • {coverage}% SUPPLY COVERAGE</div>
              </div>

              <div className="telemetry-metrics">
                <div className="t-metric">
                  <span className="t-value mono">{totals.donors}</span>
                  <span className="t-label">Verified Donors</span>
                </div>
                <div className="t-metric">
                  <span className="t-value mono text-emerald">{totals.availableDonors}</span>
                  <span className="t-label">Ready Now</span>
                </div>
                <div className="t-metric">
                  <span className="t-value mono text-pink">{totals.openUnits}u</span>
                  <span className="t-label">Requested Units</span>
                </div>
                <div className="t-metric">
                  <span className="t-value mono">{totals.campaigns}</span>
                  <span className="t-label">Active Camps</span>
                </div>
              </div>

              {topAlert && (
                <div className="telemetry-alert">
                  <div className="t-alert-head">
                    <Sparkles size={14} />
                    <span>AI Shortage Signal • {topAlert.group}</span>
                  </div>
                  <p>{topAlert.msg}</p>
                </div>
              )}

              <div className="telemetry-footer">
                <Link to="/insights" className="t-link">
                  <span>Open Full AI Analytics</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Eligibility Checklist ─── */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="eyebrow">Clinical Screening Standards</div>
            <h2 className="heading-lg">Donation <span className="text-gradient">Eligibility</span></h2>
            <div className="divider" />
            <p className="text-muted">Verify core health benchmarks before registering as a volunteer blood donor.</p>
          </div>

          <div className="eligibility-grid">
            {eligList.map((item, i) => {
              const Icon = eligibilityIcons[item.key] || ShieldCheck;
              return (
                <div key={item.title} className="card elig-card fade-in-up" style={{ animationDelay: `${i * 0.06}s` }}>
                  <div className="elig-top">
                    <div className="elig-icon-box">
                      <Icon size={20} strokeWidth={2} />
                    </div>
                    <span className="badge badge-red mono">{item.metric || item.desc}</span>
                  </div>
                  <h3 className="heading-sm">{item.title}</h3>
                  <p className="text-muted">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Blood Compatibility Matrix ─── */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div className="eyebrow">ABO &amp; Rh Matrix</div>
            <h2 className="heading-lg">Interactive <span className="text-gradient">Blood Compatibility</span></h2>
            <div className="divider" />
            <p className="text-muted">Select any blood group to inspect safe recipient and donor compatibility pathways.</p>
          </div>

          <div className="compat-selector">
            {groupsList.map((g) => (
              <button
                key={g}
                className={`blood-chip ${selectedGroup === g ? 'active' : ''}`}
                onClick={() => setSelectedGroup(g)}
              >
                {g}
              </button>
            ))}
          </div>

          {compat && (
            <div className="compat-grid grid-2">
              <div className="glass-card compat-panel">
                <div className="compat-head">
                  <span className="badge badge-green">Outbound Safe</span>
                  <h3 className="heading-md">
                    <span className="text-gradient mono">{selectedGroup}</span> Can Donate To
                  </h3>
                </div>
                <div className="compat-chips">
                  {compat.canDonateTo.map((g) => (
                    <span key={g} className="blood-chip active">{g}</span>
                  ))}
                </div>
              </div>

              <div className="glass-card compat-panel">
                <div className="compat-head">
                  <span className="badge badge-blue">Inbound Safe</span>
                  <h3 className="heading-md">
                    <span className="text-gradient mono">{selectedGroup}</span> Can Receive From
                  </h3>
                </div>
                <div className="compat-chips">
                  {compat.canReceiveFrom.map((g) => (
                    <span key={g} className="blood-chip active">{g}</span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ─── Live Upcoming Campaigns Preview ─── */}
      <section className="section">
        <div className="container">
          <div className="section-row-head">
            <div>
              <div className="eyebrow">Live MongoDB Drives</div>
              <h2 className="heading-lg">Upcoming <span className="text-gradient">Donation Camps</span></h2>
            </div>
            <Link to="/campaigns" className="btn btn-outline">
              <span>View All Drives</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="grid-3">
              {[1, 2, 3].map((n) => <div key={n} className="skeleton" style={{ height: 220 }} />)}
            </div>
          ) : (
            <div className="grid-3">
              {camps.slice(0, 3).map((camp) => {
                const fill = Math.round((camp.registered / Math.max(camp.slots, 1)) * 100);
                return (
                  <div key={camp._id} className="card home-camp-card">
                    <div className="camp-card-top">
                      <span className="badge badge-red">{camp.city}</span>
                      <span className="mono camp-date">{camp.date}</span>
                    </div>
                    <h3 className="heading-sm">{camp.name}</h3>
                    <p className="camp-org">{camp.organization}</p>
                    <p className="camp-loc"><MapPin size={14} /> {camp.location}</p>
                    <div className="camp-prog-wrap">
                      <div className="camp-prog-labels">
                        <span>Capacity</span>
                        <span className="mono">{camp.registered}/{camp.slots} ({fill}%)</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${fill}%` }} />
                      </div>
                    </div>
                    <Link to="/campaigns" className="btn btn-ghost btn-sm" style={{ width: '100%', marginTop: 14 }}>
                      <Droplet size={14} />
                      <span>Book Appointment</span>
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ─── Bottom CTA Banner ─── */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="cta-banner glass-card">
            <div>
              <div className="eyebrow"><Zap size={13} /> Automated SMTP Dispatch</div>
              <h2 className="heading-lg">Need Blood Urgently or Want to Organize a Drive?</h2>
              <p className="text-muted" style={{ maxWidth: 600, marginTop: 8 }}>
                Submit an inquiry or hospital coordination message directly into our MongoDB backend with
                instant SMTP email confirmation.
              </p>
            </div>
            <div className="cta-actions">
              <Link to="/contact" className="btn btn-primary btn-lg">Contact Support</Link>
              <Link to="/register" className="btn btn-outline btn-lg">Become a Donor</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
