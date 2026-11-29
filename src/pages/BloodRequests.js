import React, { useState, useEffect } from 'react';
import { bloodRequests, bloodTypes, cities } from '../data/mockData';
import './BloodRequests.css';

const PROFILE_KEY = 'bdp_donor_profile';

export default function BloodRequests() {
  const [activeTab, setActiveTab] = useState('requests');
  const [profile, setProfile]     = useState(() => {
    const saved = localStorage.getItem(PROFILE_KEY);
    return saved ? JSON.parse(saved) : { name:'', age:'', bloodGroup:'', city:'', phone:'', email:'', available: true, consent: false, notes:'' };
  });
  const [saved, setSaved]         = useState(false);
  const [filterGroup, setFilterGroup] = useState('All');
  const [toast, setToast]         = useState('');

  useEffect(() => {
    if (toast) { const t = setTimeout(() => setToast(''), 3000); return () => clearTimeout(t); }
  }, [toast]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!profile.consent) { setToast('⚠️ Please accept the privacy consent to continue.'); return; }
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    setSaved(true);
    setToast('✅ Profile saved successfully!');
  };

  const filteredReq = bloodRequests.filter(r => filterGroup === 'All' || r.bloodGroup === filterGroup);

  const urgencyBadge = (u) => {
    const map = { Critical:'badge-red', High:'badge-orange', Medium:'badge-yellow', Low:'badge-green' };
    return `badge ${map[u] || 'badge-blue'}`;
  };

  return (
    <div className="page-wrapper" style={{ paddingTop: 110 }}>
      {toast && <div className="toast">{toast}</div>}
      <div className="container">

        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <h1 className="heading-lg">Donor <span className="text-gradient">Profile & Blood Requests</span></h1>
          <div className="divider" />
          <p className="text-muted">Manage your donor profile and browse urgent blood requests from hospitals.</p>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button id="tab-requests" className={`tab ${activeTab === 'requests' ? 'active' : ''}`} onClick={() => setActiveTab('requests')}>
            🩸 Blood Requests
          </button>
          <button id="tab-profile" className={`tab ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
            👤 My Donor Profile
          </button>
        </div>

        {/* ── BLOOD REQUESTS TAB ── */}
        {activeTab === 'requests' && (
          <div className="fade-in-up">
            {/* Filter */}
            <div className="req-filter-row glass-card" style={{marginBottom:24}}>
              <span className="form-label">Filter by Blood Group:</span>
              {['All', ...bloodTypes].map(g => (
                <button key={g} className={`blood-chip ${filterGroup === g ? 'active' : ''}`}
                  style={{width:'auto',padding:'4px 12px',borderRadius:'6px'}}
                  onClick={() => setFilterGroup(g)}>{g}</button>
              ))}
            </div>

            {/* Request Cards */}
            <div className="requests-list">
              {filteredReq.map((req, i) => (
                <div key={req.id} className="card req-card fade-in-up" style={{ animationDelay: `${i * 0.08}s` }}>
                  <div className="req-left">
                    <div className="req-blood">{req.bloodGroup}</div>
                    <div>
                      <h3 className="req-patient">{req.patientName}</h3>
                      <p className="text-muted" style={{fontSize:'0.88rem'}}>🏥 {req.hospital}</p>
                      <p className="text-muted" style={{fontSize:'0.85rem'}}>📍 {req.city}</p>
                    </div>
                  </div>
                  <div className="req-middle">
                    <div className="req-detail"><span>Units Needed</span><strong>{req.units} units</strong></div>
                    <div className="req-detail"><span>Date Needed</span><strong>{new Date(req.date).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</strong></div>
                  </div>
                  <div className="req-right">
                    <span className={`${urgencyBadge(req.urgency)} urgency-badge`}>{req.urgency}</span>
                    <a href={`tel:${req.contact}`} className="btn btn-primary btn-sm">📞 Respond</a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── DONOR PROFILE TAB ── */}
        {activeTab === 'profile' && (
          <form className="profile-form glass-card fade-in-up" onSubmit={handleSave}>
            <div className="profile-form-header">
              <div>
                <h2 className="heading-md">My Donor Profile</h2>
                <p className="text-muted">Your information is stored locally and never shared without consent.</p>
              </div>
              {saved && <span className="badge badge-green">✅ Profile Saved</span>}
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input id="profile-name" required className="form-control" placeholder="Your full name"
                  value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Age *</label>
                <input id="profile-age" required type="number" min="18" max="65" className="form-control" placeholder="18–65"
                  value={profile.age} onChange={e => setProfile({...profile, age: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Blood Group *</label>
                <select id="profile-blood-group" required className="form-control"
                  value={profile.bloodGroup} onChange={e => setProfile({...profile, bloodGroup: e.target.value})}>
                  <option value="">Select Blood Group</option>
                  {bloodTypes.map(g => <option key={g}>{g}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">City *</label>
                <select id="profile-city" required className="form-control"
                  value={profile.city} onChange={e => setProfile({...profile, city: e.target.value})}>
                  <option value="">Select City</option>
                  {cities.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input id="profile-phone" className="form-control" placeholder="10-digit mobile number"
                  value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input id="profile-email" type="email" className="form-control" placeholder="your@email.com"
                  value={profile.email} onChange={e => setProfile({...profile, email: e.target.value})} />
              </div>
            </div>

            <div className="form-group" style={{marginTop:16}}>
              <label className="form-label">Additional Notes / Medical Info</label>
              <textarea id="profile-notes" className="form-control" rows={3}
                placeholder="Any medical conditions, preferred donation types, etc."
                value={profile.notes} onChange={e => setProfile({...profile, notes: e.target.value})} />
            </div>

            {/* Availability Toggle */}
            <div className="availability-row">
              <div>
                <h3 className="heading-sm">Availability Status</h3>
                <p className="text-muted" style={{fontSize:'0.88rem'}}>Are you currently available to donate?</p>
              </div>
              <label className="toggle-switch">
                <input id="profile-availability" type="checkbox" checked={profile.available}
                  onChange={e => setProfile({...profile, available: e.target.checked})} />
                <span className="toggle-slider" />
                <span className="toggle-label">{profile.available ? '✅ Available' : '⛔ Unavailable'}</span>
              </label>
            </div>

            {/* Privacy Consent */}
            <div className="consent-box">
              <div className="consent-icon">🔒</div>
              <div className="consent-text">
                <strong>Privacy & Consent</strong>
                <p>Your data is stored locally in your browser. We will never sell or share your personal information with third parties without your explicit consent.</p>
              </div>
              <label className="consent-check">
                <input id="profile-consent" type="checkbox" checked={profile.consent}
                  onChange={e => setProfile({...profile, consent: e.target.checked})} />
                <span>I agree to the privacy policy and consent to sharing my profile for blood donation purposes.</span>
              </label>
            </div>

            <button id="save-profile" type="submit" className="btn btn-primary btn-lg" style={{marginTop:8}}>
              💾 Save Profile
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
