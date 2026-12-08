import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Droplet,
  History,
  Loader2,
  MapPin,
} from 'lucide-react';
import api from '../services/api';
import { bloodTypes as fallbackGroups } from '../data/mockData';
import './Campaigns.css';

export default function Campaigns() {
  const [step, setStep] = useState('list'); // list | form | confirm | history
  const [camps, setCamps] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [selectedCamp, setSelectedCamp] = useState(null);
  const [bloodTypes, setBloodTypes] = useState(fallbackGroups);
  const [filterCity, setFilterCity] = useState('All');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [lastBooking, setLastBooking] = useState(null);
  const [toast, setToast] = useState('');
  const [form, setForm] = useState({ name: '', email: '', phone: '', bloodGroup: 'O+', date: '' });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [campRes, regRes] = await Promise.all([
        api.getCampaigns(),
        api.getCampaignRegistrations(),
      ]);
      setCamps(campRes.campaigns || []);
      setRegistrations(regRes.registrations || []);
    } catch (err) {
      showToast(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    api.getFormConfig().then((cfg) => {
      if (cfg.bloodTypes) setBloodTypes(cfg.bloodTypes);
    }).catch(() => {});
  }, [loadData]);

  const campCities = ['All', ...new Set(camps.map((c) => c.city))];
  const filtered = camps.filter((c) => filterCity === 'All' || c.city === filterCity);

  const startRegister = (camp) => {
    setSelectedCamp(camp);
    setForm((prev) => ({ ...prev, date: camp.date }));
    setStep('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submitReg = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.registerCampaign(selectedCamp._id, form);
      setLastBooking(res);
      setStep('confirm');
      showToast(
        res.emailStatus?.userEmail?.sent
          ? `Registered for ${selectedCamp.name}! Confirmation pass sent to your email.`
          : `Appointment confirmed for ${selectedCamp.name}!`
      );
      loadData();
    } catch (err) {
      showToast(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const markAttended = async (regId) => {
    try {
      await api.markRegistrationAttended(regId);
      showToast('Marked as Attended! Thank you for donating.');
      loadData();
    } catch (err) {
      showToast(err.message);
    }
  };

  const pct = (camp) => Math.round((camp.registered / Math.max(camp.slots, 1)) * 100);
  const confirmedList = registrations.filter((r) => r.status === 'Confirmed');
  const attendedList = registrations.filter((r) => r.status === 'Attended');

  return (
    <div className="page-wrapper">
      {toast && <div className="toast">{toast}</div>}
      <div className="container">
        <div className="camp-page-header">
          <div>
            <div className="eyebrow">Community Donation Drives</div>
            <h1 className="heading-lg">Campaigns &amp; <span className="text-gradient">Appointments</span></h1>
            <div className="divider" />
            <p className="text-muted">Reserve your donation camp slot, receive your confirmation pass, and track your donation history.</p>
          </div>

          <div className="tabs" style={{ marginBottom: 0 }}>
            <button className={`tab ${step !== 'history' ? 'active' : ''}`} onClick={() => setStep('list')}>
              <CalendarDays size={15} />
              <span>Active Camps ({camps.length})</span>
            </button>
            <button className={`tab ${step === 'history' ? 'active' : ''}`} onClick={() => setStep('history')}>
              <History size={15} />
              <span>My Bookings ({registrations.length})</span>
            </button>
          </div>
        </div>

        {step === 'list' && (
          <>
            <div className="glass-card city-filter-row">
              <span className="form-label">Filter by City:</span>
              {campCities.map((c) => (
                <button
                  key={c}
                  className={`btn btn-sm ${filterCity === c ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setFilterCity(c)}
                >
                  {c}
                </button>
              ))}
            </div>

            {loading ? (
              <div style={{ display: 'grid', gap: 16 }}>
                {[1, 2, 3].map((n) => <div key={n} className="skeleton" style={{ height: 180 }} />)}
              </div>
            ) : (
              <div className="camps-list">
                {filtered.map((camp, i) => (
                  <div key={camp._id} className="card camp-detail-card fade-in-up" style={{ animationDelay: `${i * 0.05}s` }}>
                    <div className="camp-top">
                      <div>
                        <div className="camp-badges">
                          <span className="badge badge-red">{camp.city}</span>
                          <span className="badge badge-blue mono">{camp.date}</span>
                        </div>
                        <h2 className="heading-md">{camp.name}</h2>
                        <p className="camp-org-name"><Building2 size={14} /> {camp.organization}</p>
                      </div>
                      <div className="camp-slots-pill">
                        <span className="mono">{pct(camp)}%</span>
                        <small>{camp.registered}/{camp.slots} booked</small>
                      </div>
                    </div>

                    <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: 14 }}>{camp.description}</p>

                    <div className="camp-details-row">
                      <span><MapPin size={14} /> {camp.location}</span>
                      <span><Clock size={14} /> {camp.time}</span>
                    </div>

                    <div className="camp-bottom-row">
                      <div className="camp-needed">
                        <span className="form-label" style={{ marginRight: 6 }}>Priority Groups:</span>
                        {(camp.bloodNeeded || []).map((g) => (
                          <span key={g} className="blood-chip chip-sm">{g}</span>
                        ))}
                      </div>
                      <button className="btn btn-primary" onClick={() => startRegister(camp)}>
                        <Droplet size={15} />
                        <span>Reserve Appointment</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {step === 'form' && selectedCamp && (
          <div className="glass-card camp-form-card fade-in-up">
            <button className="btn btn-ghost btn-sm" onClick={() => setStep('list')} style={{ marginBottom: 18 }}>
              <ArrowLeft size={14} /> Back to Camps
            </button>
            <h2 className="heading-md">Register for {selectedCamp.name}</h2>
            <p className="text-muted" style={{ marginBottom: 22 }}>
              {selectedCamp.location} • {selectedCamp.date} ({selectedCamp.time})
            </p>

            <form onSubmit={submitReg} className="grid-2">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input required className="form-control" placeholder="Your full name" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Email (for Confirmation Pass)</label>
                <input type="email" className="form-control" placeholder="you@example.com" value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number *</label>
                <input required className="form-control" placeholder="10-digit mobile" value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Blood Group *</label>
                <select className="form-control" value={form.bloodGroup}
                  onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}>
                  {bloodTypes.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Appointment Date *</label>
                <input required type="date" className="form-control" value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                  {submitting ? <><Loader2 size={17} className="spin" /> <span>Confirming...</span></> : 'Confirm Appointment'}
                </button>
              </div>
            </form>
          </div>
        )}

        {step === 'confirm' && lastBooking && (
          <div className="glass-card camp-confirm-card fade-in-up">
            <div className="confirm-badge-icon"><CheckCircle2 size={32} /></div>
            <h2 className="heading-lg">Appointment Confirmed!</h2>
            <p className="text-muted">
              Booked for <strong>{lastBooking.registration?.name}</strong> at <strong>{lastBooking.registration?.campName}</strong>.
            </p>
            <div className="confirm-details-box">
              <div><span>Booking ID</span><strong className="mono">{lastBooking.registration?._id}</strong></div>
              <div><span>Blood Group</span><strong className="mono">{lastBooking.registration?.bloodGroup}</strong></div>
              <div><span>Date</span><strong className="mono">{lastBooking.registration?.date}</strong></div>
              <div><span>Confirmation</span><strong>{lastBooking.emailStatus?.userEmail?.sent ? 'Sent via Email' : 'Confirmed'}</strong></div>
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 22 }}>
              <button className="btn btn-primary" onClick={() => setStep('history')}>View My Bookings</button>
              <button className="btn btn-ghost" onClick={() => setStep('list')}>Browse More Camps</button>
            </div>
          </div>
        )}

        {step === 'history' && (
          <div className="fade-in-up" style={{ display: 'grid', gap: 28 }}>
            <div>
              <h2 className="heading-md" style={{ marginBottom: 14 }}>Upcoming Appointments ({confirmedList.length})</h2>
              {confirmedList.length === 0 ? (
                <div className="glass-card text-muted">No active appointments yet. Book a camp to get started.</div>
              ) : (
                <div className="history-grid">
                  {confirmedList.map((r) => (
                    <div key={r._id} className="card history-card">
                      <div className="camp-badges">
                        <span className="badge badge-blue">{r.status}</span>
                        <span className="badge badge-red mono">{r.bloodGroup}</span>
                      </div>
                      <h3 className="heading-sm">{r.campName}</h3>
                      <p className="text-muted" style={{ fontSize: '0.85rem', margin: '6px 0 14px' }}>
                        {r.name} • {r.city} • {r.date}
                      </p>
                      <button className="btn btn-outline btn-sm" onClick={() => markAttended(r._id)}>
                        <CheckCircle2 size={14} /> Mark as Attended
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h2 className="heading-md" style={{ marginBottom: 14 }}>Completed Donations ({attendedList.length})</h2>
              {attendedList.length === 0 ? (
                <div className="glass-card text-muted">No completed donations logged yet.</div>
              ) : (
                <div className="history-grid">
                  {attendedList.map((r) => (
                    <div key={r._id} className="card history-card">
                      <div className="camp-badges">
                        <span className="badge badge-green">Attended ({r.units} unit)</span>
                        <span className="badge badge-red mono">{r.bloodGroup}</span>
                      </div>
                      <h3 className="heading-sm">{r.campName}</h3>
                      <p className="text-muted" style={{ fontSize: '0.85rem', marginTop: 6 }}>
                        {r.name} • {r.city} • {r.date}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
