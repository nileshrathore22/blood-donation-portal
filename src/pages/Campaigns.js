import React, { useState, useEffect } from 'react';
import { camps, bloodTypes } from '../data/mockData';
import './Campaigns.css';

const REG_KEY = 'bdp_registrations';
const HIST_KEY = 'bdp_history';

export default function Campaigns() {
  const [step, setStep]           = useState('list'); // list | form | confirm | history
  const [selectedCamp, setSelectedCamp] = useState(null);
  const [form, setForm]           = useState({ name:'', phone:'', bloodGroup:'', date:'' });
  const [registrations, setRegistrations] = useState(() => JSON.parse(localStorage.getItem(REG_KEY) || '[]'));
  const [history, setHistory]     = useState(() => JSON.parse(localStorage.getItem(HIST_KEY) || '[]'));
  const [toast, setToast]         = useState('');
  const [filterCity, setFilterCity] = useState('All');

  useEffect(() => {
    if (toast) { const t = setTimeout(() => setToast(''), 4000); return () => clearTimeout(t); }
  }, [toast]);

  const campCities = ['All', ...new Set(camps.map(c => c.city))];
  const filtered = camps.filter(c => filterCity === 'All' || c.city === filterCity);

  const startRegister = (camp) => { setSelectedCamp(camp); setStep('form'); window.scrollTo(0, 0); };

  const submitReg = (e) => {
    e.preventDefault();
    const reg = { ...form, campId: selectedCamp.id, campName: selectedCamp.name, city: selectedCamp.city, registeredAt: new Date().toISOString(), id: Date.now() };
    const newRegs = [...registrations, reg];
    setRegistrations(newRegs);
    localStorage.setItem(REG_KEY, JSON.stringify(newRegs));
    setStep('confirm');
    setToast(`✅ Successfully registered for ${selectedCamp.name}!`);
  };

  const moveToHistory = (reg) => {
    const attended = [...history, { ...reg, attended: true, units: 1 }];
    const remaining = registrations.filter(r => r.id !== reg.id);
    setHistory(attended); setRegistrations(remaining);
    localStorage.setItem(HIST_KEY, JSON.stringify(attended));
    localStorage.setItem(REG_KEY, JSON.stringify(remaining));
    setToast('🎉 Marked as attended! Great contribution!');
  };

  const pct = (camp) => Math.round((camp.registered / camp.slots) * 100);

  return (
    <div className="page-wrapper" style={{ paddingTop: 110 }}>
      {toast && <div className="toast">{toast}</div>}
      <div className="container">

        {/* Header */}
        <div className="camp-page-header">
          <div>
            <h1 className="heading-lg">Campaigns & <span className="text-gradient">Appointments</span></h1>
            <div className="divider" />
            <p className="text-muted">Register for donation camps, track your appointments, and view participation history.</p>
          </div>
          <div className="camp-nav-tabs">
            <button className={`tab ${step === 'list' || step === 'form' || step === 'confirm' ? 'active' : ''}`} onClick={() => setStep('list')}>📅 Camps</button>
            <button className={`tab ${step === 'history' ? 'active' : ''}`} onClick={() => setStep('history')}>📊 My History</button>
          </div>
        </div>

        {/* ── CAMP LIST ── */}
        {(step === 'list') && (
          <>
            {/* City Filter */}
            <div className="glass-card city-filter-row" style={{marginBottom:32}}>
              <span className="form-label">Filter by City:</span>
              {campCities.map(c => (
                <button key={c} className={`btn btn-sm ${filterCity === c ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setFilterCity(c)}>{c}</button>
              ))}
            </div>

            <div className="camps-list">
              {filtered.map((camp, i) => (
                <div key={camp.id} className="card camp-detail-card fade-in-up" style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className="camp-info">
                    <div className="camp-top">
                      <div>
                        <div style={{display:'flex',gap:8,marginBottom:8}}>
                          <span className="badge badge-red">{camp.city}</span>
                          <span className="badge badge-blue">📅 {new Date(camp.date).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</span>
                        </div>
                        <h2 className="heading-md camp-title">{camp.name}</h2>
                        <p className="camp-org-name">🏥 {camp.organization}</p>
                      </div>
                      <div className="camp-slots-box">
                        <div className="slots-circle" style={{'--pct': pct(camp)}}>
                          <span>{pct(camp)}%</span>
                        </div>
                        <span className="text-muted" style={{fontSize:'0.78rem'}}>Slots Filled</span>
                      </div>
                    </div>
                    <p className="camp-desc text-muted">{camp.description}</p>
                    <div className="camp-details-row">
                      <span>📍 {camp.location}</span>
                      <span>⏰ {camp.time}</span>
                      <span>🧑‍🤝‍🧑 {camp.slots - camp.registered} slots left</span>
                    </div>
                    <div className="camp-blood-needed">
                      <span className="form-label">Blood groups needed:</span>
                      {camp.bloodNeeded.map(g => <span key={g} className="blood-chip" style={{width:'auto',padding:'4px 12px',borderRadius:'6px'}}>{g}</span>)}
                    </div>
                    <div className="progress-bar" style={{marginTop:12}}>
                      <div className="progress-fill" style={{width:`${pct(camp)}%`}} />
                    </div>
                  </div>
                  <button className="btn btn-primary register-btn" onClick={() => startRegister(camp)}
                    disabled={camp.registered >= camp.slots}>
                    {camp.registered >= camp.slots ? '⛔ Fully Booked' : '✅ Register Now →'}
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ── REGISTRATION FORM ── */}
        {step === 'form' && selectedCamp && (
          <div className="reg-flow fade-in-up">
            <button className="btn btn-ghost btn-sm" onClick={() => setStep('list')} style={{marginBottom:24}}>← Back to Camps</button>
            <div className="glass-card reg-form-card">
              <div className="reg-camp-banner">
                <div>
                  <h2 className="heading-md">{selectedCamp.name}</h2>
                  <p className="text-muted">📍 {selectedCamp.location} &nbsp;|&nbsp; ⏰ {selectedCamp.time}</p>
                  <p className="text-muted">📅 {new Date(selectedCamp.date).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p>
                </div>
                <span className="badge badge-red">{selectedCamp.city}</span>
              </div>

              <form onSubmit={submitReg} className="reg-form">
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input id="reg-name" required className="form-control" placeholder="Your full name"
                      value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number *</label>
                    <input id="reg-phone" required className="form-control" placeholder="10-digit number"
                      value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Blood Group *</label>
                    <select id="reg-blood-group" required className="form-control"
                      value={form.bloodGroup} onChange={e => setForm({...form, bloodGroup: e.target.value})}>
                      <option value="">Select Blood Group</option>
                      {bloodTypes.map(g => <option key={g}>{g}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Preferred Slot Date</label>
                    <input id="reg-date" type="date" className="form-control" min={selectedCamp.date} max={selectedCamp.date}
                      value={form.date || selectedCamp.date} onChange={e => setForm({...form, date: e.target.value})} />
                  </div>
                </div>
                <div className="reg-submit-row">
                  <button type="button" className="btn btn-ghost" onClick={() => setStep('list')}>Cancel</button>
                  <button id="submit-registration" type="submit" className="btn btn-primary btn-lg">Confirm Registration 🩸</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── CONFIRMATION ── */}
        {step === 'confirm' && selectedCamp && (
          <div className="confirm-screen fade-in-up">
            <div className="card confirm-card">
              <div className="confirm-icon">🎉</div>
              <h2 className="heading-lg">Registration <span className="text-gradient">Confirmed!</span></h2>
              <p className="text-muted">You have successfully registered for <strong>{selectedCamp.name}</strong></p>
              <div className="confirm-details">
                <div className="confirm-row"><span>📅 Date</span><strong>{new Date(selectedCamp.date).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</strong></div>
                <div className="confirm-row"><span>⏰ Time</span><strong>{selectedCamp.time}</strong></div>
                <div className="confirm-row"><span>📍 Location</span><strong>{selectedCamp.location}</strong></div>
                <div className="confirm-row"><span>🏥 Organizer</span><strong>{selectedCamp.organization}</strong></div>
                <div className="confirm-row"><span>👤 Registered as</span><strong>{form.name}</strong></div>
                <div className="confirm-row"><span>🩸 Blood Group</span><strong>{form.bloodGroup}</strong></div>
              </div>
              <div className="confirm-reminder">
                <span>⏰</span>
                <p>Reminder: Please stay hydrated and have a light meal before donating. Bring a valid ID proof.</p>
              </div>
              <div style={{display:'flex',gap:12,justifyContent:'center',marginTop:24,flexWrap:'wrap'}}>
                <button className="btn btn-outline" onClick={() => setStep('list')}>← View More Camps</button>
                <button className="btn btn-primary" onClick={() => setStep('history')}>📊 My History →</button>
              </div>
            </div>
          </div>
        )}

        {/* ── HISTORY ── */}
        {step === 'history' && (
          <div className="fade-in-up">
            {/* Upcoming Registrations */}
            <h2 className="heading-md" style={{marginBottom:16}}>📅 Upcoming Registrations <span className="badge badge-blue" style={{marginLeft:8}}>{registrations.length}</span></h2>
            {registrations.length === 0 ? (
              <div className="glass-card empty-state">
                <span style={{fontSize:'2.5rem'}}>📭</span>
                <p>No upcoming registrations yet. <button className="btn btn-outline btn-sm" onClick={() => setStep('list')}>Register for a camp</button></p>
              </div>
            ) : (
              <div className="history-list" style={{marginBottom:40}}>
                {registrations.map(r => (
                  <div key={r.id} className="card history-card">
                    <div className="history-left">
                      <span className="badge badge-yellow">⏳ Upcoming</span>
                      <h3>{r.campName}</h3>
                      <p className="text-muted">📍 {r.city} &nbsp;|&nbsp; 👤 {r.name} &nbsp;|&nbsp; 🩸 {r.bloodGroup}</p>
                      <p className="text-muted" style={{fontSize:'0.8rem'}}>Registered: {new Date(r.registeredAt).toLocaleString('en-IN')}</p>
                    </div>
                    <button className="btn btn-ghost btn-sm" onClick={() => moveToHistory(r)}>Mark Attended ✓</button>
                  </div>
                ))}
              </div>
            )}

            {/* Participation History */}
            <h2 className="heading-md" style={{marginBottom:16}}>🏆 Participation History <span className="badge badge-green" style={{marginLeft:8}}>{history.length}</span></h2>
            {history.length === 0 ? (
              <div className="glass-card empty-state"><span style={{fontSize:'2.5rem'}}>📜</span><p>No donation history yet. Keep donating!</p></div>
            ) : (
              <div className="history-list">
                {history.map((r, i) => (
                  <div key={i} className="card history-card">
                    <div className="history-left">
                      <span className="badge badge-green">✅ Attended</span>
                      <h3>{r.campName}</h3>
                      <p className="text-muted">📍 {r.city} &nbsp;|&nbsp; 👤 {r.name} &nbsp;|&nbsp; 🩸 {r.bloodGroup}</p>
                      <p className="text-muted" style={{fontSize:'0.8rem'}}>Donated: {new Date(r.registeredAt).toLocaleString('en-IN')}</p>
                    </div>
                    <div style={{textAlign:'right'}}>
                      <div style={{fontSize:'2rem',fontWeight:800,color:'#e63946'}}>{r.units}</div>
                      <div style={{fontSize:'0.78rem',color:'#9898b0'}}>unit donated</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
