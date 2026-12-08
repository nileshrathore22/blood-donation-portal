import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Droplet,
  HeartPulse,
  Loader2,
  MapPin,
  PhoneCall,
  PlusCircle,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import api from '../services/api';
import { bloodTypes as fallbackGroups, cities as fallbackCities } from '../data/mockData';
import './BloodRequests.css';

export default function BloodRequests() {
  const [activeTab, setActiveTab] = useState('requests');
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterGroup, setFilterGroup] = useState('All');
  const [bloodTypes, setBloodTypes] = useState(fallbackGroups);
  const [cities, setCities] = useState(fallbackCities);
  const [toast, setToast] = useState('');

  // AI Match Modal State
  const [matchModal, setMatchModal] = useState(null);
  const [matchLoading, setMatchLoading] = useState(false);

  // New Blood Request Form
  const [newReq, setNewReq] = useState({
    patientName: '',
    bloodGroup: 'O-',
    units: 2,
    hospital: '',
    city: 'Mumbai',
    urgency: 'High',
    date: new Date().toISOString().split('T')[0],
    contact: '',
    email: '',
    notes: '',
  });
  const [submittingReq, setSubmittingReq] = useState(false);

  // Donor Quick Profile Lookup / Update
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('bdp_donor_profile');
    return saved
      ? JSON.parse(saved)
      : { name: '', email: '', phone: '', age: 25, weight: 65, bloodGroup: 'O+', city: 'Mumbai', available: true, medicalNotes: '' };
  });
  const [lookupEmail, setLookupEmail] = useState(profile.email || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getRequests();
      setRequests(res.requests || []);
    } catch (err) {
      showToast(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
    api.getFormConfig().then((cfg) => {
      if (cfg.bloodTypes) setBloodTypes(cfg.bloodTypes);
      if (cfg.cities) setCities(cfg.cities);
    }).catch(() => {});
  }, [fetchRequests]);

  const handleAIMatch = async (req) => {
    setMatchLoading(true);
    setMatchModal({ request: req, data: null });
    try {
      const data = await api.matchDonors({
        bloodGroup: req.bloodGroup,
        city: req.city,
        urgency: req.urgency,
      });
      setMatchModal({ request: req, data });
    } catch (err) {
      showToast(`AI Match error: ${err.message}`);
      setMatchModal(null);
    } finally {
      setMatchLoading(false);
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    setSubmittingReq(true);
    try {
      const res = await api.createRequest(newReq);
      showToast(
        res.emailStatus?.adminEmail?.sent
          ? 'Blood request saved in MongoDB & SMTP emergency alert sent!'
          : 'Blood request saved in MongoDB!'
      );
      setNewReq({
        patientName: '',
        bloodGroup: 'O-',
        units: 2,
        hospital: '',
        city: 'Mumbai',
        urgency: 'High',
        date: new Date().toISOString().split('T')[0],
        contact: '',
        email: '',
        notes: '',
      });
      await fetchRequests();
      setActiveTab('requests');
      if (res.aiMatch) {
        setMatchModal({ request: res.request, data: res.aiMatch });
      }
    } catch (err) {
      showToast(`Failed: ${err.message}`);
    } finally {
      setSubmittingReq(false);
    }
  };

  const handleFulfill = async (id) => {
    try {
      await api.updateRequestStatus(id, 'Fulfilled');
      showToast('Request marked as Fulfilled in MongoDB.');
      fetchRequests();
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleLookup = async () => {
    if (!lookupEmail.trim()) return;
    try {
      const res = await api.lookupDonor(lookupEmail.trim());
      setProfile(res.donor);
      localStorage.setItem('bdp_donor_profile', JSON.stringify(res.donor));
      showToast(`Loaded profile for ${res.donor.name} from MongoDB`);
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.registerDonor({ ...profile, consent: true });
      setProfile(res.donor);
      localStorage.setItem('bdp_donor_profile', JSON.stringify(res.donor));
      showToast('Donor profile synced with MongoDB + SMTP confirmation sent!');
    } catch (err) {
      showToast(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const filteredReq = requests.filter((r) => filterGroup === 'All' || r.bloodGroup === filterGroup);

  const urgencyBadge = (u) => {
    const map = { Critical: 'badge-red', High: 'badge-orange', Medium: 'badge-yellow', Low: 'badge-green' };
    return `badge ${map[u] || 'badge-blue'}`;
  };

  return (
    <div className="page-wrapper">
      {toast && <div className="toast">{toast}</div>}

      <div className="container">
        <div className="req-top-head">
          <div>
            <div className="eyebrow">Emergency Hospital Dispatch • AI Matching</div>
            <h1 className="heading-lg">Blood <span className="text-gradient">Requests &amp; Donor Sync</span></h1>
            <div className="divider" />
            <p className="text-muted">Browse live patient requests, run AI Donor Matching, or post a new urgent requirement.</p>
          </div>
          <Link to="/register" className="btn btn-outline">Full Donor Registration</Link>
        </div>

        <div className="tabs">
          <button className={`tab ${activeTab === 'requests' ? 'active' : ''}`} onClick={() => setActiveTab('requests')}>
            <HeartPulse size={15} />
            <span>Live Blood Requests ({requests.length})</span>
          </button>
          <button className={`tab ${activeTab === 'create' ? 'active' : ''}`} onClick={() => setActiveTab('create')}>
            <PlusCircle size={15} />
            <span>Post Blood Request</span>
          </button>
          <button className={`tab ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
            <UserCheck size={15} />
            <span>Quick Donor Sync</span>
          </button>
        </div>

        {activeTab === 'requests' && (
          <div className="fade-in-up">
            <div className="req-filter-row glass-card">
              <span className="form-label">Filter Blood Group:</span>
              {['All', ...bloodTypes].map((g) => (
                <button
                  key={g}
                  className={`blood-chip chip-sm ${filterGroup === g ? 'active' : ''}`}
                  onClick={() => setFilterGroup(g)}
                >
                  {g}
                </button>
              ))}
            </div>

            {loading ? (
              <div style={{ display: 'grid', gap: 16 }}>
                {[1, 2, 3].map((n) => <div key={n} className="skeleton" style={{ height: 112 }} />)}
              </div>
            ) : (
              <div className="requests-list">
                {filteredReq.map((req) => (
                  <div key={req._id} className="card req-card">
                    <div className="req-left">
                      <div className="req-blood mono">{req.bloodGroup}</div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <h3 className="req-patient">{req.patientName}</h3>
                          {req.status === 'Fulfilled' && <span className="badge badge-green">Fulfilled</span>}
                        </div>
                        <p className="req-meta"><Building2 size={14} /> {req.hospital}</p>
                        <p className="req-meta"><MapPin size={14} /> {req.city} • <Calendar size={13} /> {req.date}</p>
                      </div>
                    </div>

                    <div className="req-middle">
                      <div className="req-detail">
                        <span>Units Required</span>
                        <strong className="mono">{req.units} unit(s)</strong>
                      </div>
                      <span className={urgencyBadge(req.urgency)}>{req.urgency}</span>
                    </div>

                    <div className="req-right">
                      <button className="btn btn-primary btn-sm" onClick={() => handleAIMatch(req)}>
                        <Sparkles size={14} />
                        <span>AI Match Donors</span>
                      </button>
                      <a href={`tel:${req.contact}`} className="btn btn-outline btn-sm">
                        <PhoneCall size={14} />
                        <span>Call</span>
                      </a>
                      {req.status !== 'Fulfilled' && (
                        <button className="btn btn-ghost btn-sm" onClick={() => handleFulfill(req._id)}>
                          <CheckCircle2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'create' && (
          <form className="glass-card fade-in-up" onSubmit={handleSubmitRequest}>
            <h2 className="heading-md" style={{ marginBottom: 6 }}>Post Urgent Blood Request</h2>
            <p className="text-muted" style={{ marginBottom: 22 }}>
              Saves directly to MongoDB, emails coordinators via SMTP, and immediately scores matching donors.
            </p>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Patient Name *</label>
                <input required className="form-control" placeholder="Patient full name" value={newReq.patientName}
                  onChange={(e) => setNewReq({ ...newReq, patientName: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Blood Group Required *</label>
                <select className="form-control" value={newReq.bloodGroup}
                  onChange={(e) => setNewReq({ ...newReq, bloodGroup: e.target.value })}>
                  {bloodTypes.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Units Needed *</label>
                <input required type="number" min="1" max="20" className="form-control" value={newReq.units}
                  onChange={(e) => setNewReq({ ...newReq, units: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Urgency Level *</label>
                <select className="form-control" value={newReq.urgency}
                  onChange={(e) => setNewReq({ ...newReq, urgency: e.target.value })}>
                  {['Critical', 'High', 'Medium', 'Low'].map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Hospital Name *</label>
                <input required className="form-control" placeholder="e.g., Lilavati Hospital" value={newReq.hospital}
                  onChange={(e) => setNewReq({ ...newReq, hospital: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">City *</label>
                <select className="form-control" value={newReq.city}
                  onChange={(e) => setNewReq({ ...newReq, city: e.target.value })}>
                  {cities.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Required Date *</label>
                <input required type="date" className="form-control" value={newReq.date}
                  onChange={(e) => setNewReq({ ...newReq, date: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Contact Phone *</label>
                <input required className="form-control" placeholder="10-digit emergency contact" value={newReq.contact}
                  onChange={(e) => setNewReq({ ...newReq, contact: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Notification Email (Optional)</label>
                <input type="email" className="form-control" placeholder="Receive SMTP receipt" value={newReq.email}
                  onChange={(e) => setNewReq({ ...newReq, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Clinical Notes</label>
                <input className="form-control" placeholder="Ward / procedure notes" value={newReq.notes}
                  onChange={(e) => setNewReq({ ...newReq, notes: e.target.value })} />
              </div>
            </div>
            <div style={{ marginTop: 22, display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary btn-lg" disabled={submittingReq}>
                {submittingReq ? <><Loader2 size={17} className="spin" /> <span>Submitting...</span></> : 'Submit Request & Match Donors'}
              </button>
            </div>
          </form>
        )}

        {activeTab === 'profile' && (
          <div className="glass-card fade-in-up">
            <div className="lookup-bar">
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">Load Existing Profile by Email</label>
                <input className="form-control" placeholder="Enter your registered donor email" value={lookupEmail}
                  onChange={(e) => setLookupEmail(e.target.value)} />
              </div>
              <button type="button" className="btn btn-outline" onClick={handleLookup}>Fetch from MongoDB</button>
            </div>

            <form onSubmit={handleSaveProfile} style={{ marginTop: 24 }}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input required className="form-control" value={profile.name || ''}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input required type="email" className="form-control" value={profile.email || ''}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone *</label>
                  <input required className="form-control" value={profile.phone || ''}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Blood Group *</label>
                  <select className="form-control" value={profile.bloodGroup || 'O+'}
                    onChange={(e) => setProfile({ ...profile, bloodGroup: e.target.value })}>
                    {bloodTypes.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">City *</label>
                  <select className="form-control" value={profile.city || 'Mumbai'}
                    onChange={(e) => setProfile({ ...profile, city: e.target.value })}>
                    {cities.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Age *</label>
                  <input required type="number" min="18" max="65" className="form-control" value={profile.age || 25}
                    onChange={(e) => setProfile({ ...profile, age: e.target.value })} />
                </div>
              </div>

              <label className="checkbox-row" style={{ marginTop: 18 }}>
                <input type="checkbox" checked={Boolean(profile.available)}
                  onChange={(e) => setProfile({ ...profile, available: e.target.checked })} />
                <span>Mark me as <strong>Available Now</strong> for emergency donor matching</span>
              </label>

              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                  {savingProfile ? 'Syncing to MongoDB...' : 'Save / Update Profile in MongoDB'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* AI Match Modal */}
      {matchModal && (
        <div className="modal-backdrop" onClick={() => setMatchModal(null)}>
          <div className="modal-panel glass-card fade-in-up" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div>
                <div className="eyebrow"><Sparkles size={13} /> AI Donor Smart Matcher</div>
                <h2 className="heading-md">
                  Top Compatible Donors for {matchModal.request.bloodGroup} in {matchModal.request.city}
                </h2>
              </div>
              <button className="ai-close-btn" onClick={() => setMatchModal(null)}><X size={18} /></button>
            </div>

            {matchLoading ? (
              <div style={{ padding: 40, textAlign: 'center' }}>
                <Loader2 size={28} className="spin text-red" />
                <p className="text-muted" style={{ marginTop: 10 }}>Scoring donors across ABO/Rh matrix, proximity &amp; cooldown...</p>
              </div>
            ) : (
              <div className="match-list">
                <p className="text-muted" style={{ fontSize: '0.84rem', marginBottom: 14 }}>
                  Compatible Groups: <strong className="mono">{matchModal.data?.compatibleGroups?.join(', ')}</strong> • Ready Now:{' '}
                  <strong>{matchModal.data?.readyNowCount}</strong> of {matchModal.data?.totalCompatible}
                </p>
                {(matchModal.data?.matches || []).map((d) => (
                  <div key={d._id} className="match-row">
                    <div className="match-score-pill mono">{d.aiMatchScore}%</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <strong>{d.name}</strong>
                        <span className="badge badge-red mono">{d.bloodGroup}</span>
                        <span className="text-muted" style={{ fontSize: '0.8rem' }}><MapPin size={12} /> {d.city}</span>
                      </div>
                      <div className="match-reasons">
                        {d.matchReasons.slice(0, 3).map((r, idx) => (
                          <span key={idx}><Droplet size={10} /> {r}</span>
                        ))}
                      </div>
                    </div>
                    <a href={`tel:${d.phone}`} className="btn btn-primary btn-sm">Call</a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
