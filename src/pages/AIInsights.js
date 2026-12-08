import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  Bot,
  Droplet,
  MapPin,
  RefreshCw,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import api from '../services/api';
import { bloodTypes, cities } from '../data/mockData';
import './AIInsights.css';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="ai-tooltip">
        <p className="ai-tooltip-title">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color, fontSize: '0.84rem' }}>
            {p.name}: <strong className="mono">{p.value}</strong>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AIInsights() {
  const [activeSection, setActiveSection] = useState('demand');
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);

  // Interactive AI Match Simulator state
  const [simGroup, setSimGroup] = useState('O-');
  const [simCity, setSimCity] = useState('Mumbai');
  const [simResults, setSimResults] = useState(null);
  const [simLoading, setSimLoading] = useState(false);

  const loadInsights = async () => {
    setLoading(true);
    try {
      const data = await api.getAIInsights();
      setInsights(data);
    } catch (err) {
      console.error('AI insights error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInsights();
  }, []);

  const runSimulator = async () => {
    setSimLoading(true);
    try {
      const res = await api.matchDonors({ bloodGroup: simGroup, city: simCity, urgency: 'Critical' });
      setSimResults(res);
    } finally {
      setSimLoading(false);
    }
  };

  const sections = [
    { id: 'demand', label: 'Demand vs Supply', Icon: Droplet },
    { id: 'trends', label: 'Forecast Trends', Icon: TrendingUp },
    { id: 'locations', label: 'City Analytics', Icon: MapPin },
    { id: 'campaigns', label: 'Camp Fill Rates', Icon: Target },
    { id: 'suggested', label: 'AI Campaign Engine', Icon: Sparkles },
    { id: 'matcher', label: 'AI Donor Matcher', Icon: Bot },
  ];

  const kpis = insights?.kpis || {};
  const totals = insights?.totals || {};

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="ai-header">
          <div>
            <div className="eyebrow">
              <Sparkles size={13} />
              <span>Predictive Blood Supply &amp; AI Analytics</span>
            </div>
            <h1 className="heading-lg">AI Donation <span className="text-gradient">Intelligence</span></h1>
            <div className="divider" />
            <p className="text-muted">
              Real-time shortage detection, next-month demand forecasting, and multi-factor donor scoring
              computed from live network activity.
            </p>
          </div>

          <div className="ai-score-card glass-card">
            <div className="ai-score-top">
              <span className="ai-score mono">{kpis.supplyCoverage ?? 0}%</span>
              <button className="btn btn-ghost btn-sm" onClick={loadInsights} title="Recompute live insights">
                <RefreshCw size={14} />
              </button>
            </div>
            <div className="ai-score-label">Live Supply Coverage Score</div>
            <div className="progress-bar" style={{ marginTop: 10 }}>
              <div className="progress-fill" style={{ width: `${kpis.supplyCoverage ?? 0}%` }} />
            </div>
            <p className="text-muted" style={{ fontSize: '0.76rem', marginTop: 8 }}>
              Computed across {totals.availableDonors ?? 0} available donors &amp; {totals.openUnits ?? 0} requested units
            </p>
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="grid-4" style={{ marginBottom: 30 }}>
          {[
            { label: 'Most Requested Group', value: kpis.mostRequestedGroup || 'O-', sub: `${kpis.mostRequestedUnits ?? 0} unit(s) open`, Icon: Droplet },
            { label: 'Donor Readiness', value: `${kpis.availabilityRate ?? 0}%`, sub: `${totals.availableDonors ?? 0}/${totals.donors ?? 0} available`, Icon: Activity },
            { label: 'Top Donor Hub', value: kpis.topCity || 'Mumbai', sub: `${kpis.topCityDonors ?? 0} registered donors`, Icon: MapPin },
            { label: 'Camp Utilization', value: `${kpis.avgFillRate ?? 0}%`, sub: `${totals.campaigns ?? 0} active camps`, Icon: Target },
          ].map((k, i) => (
            <div key={i} className="card ai-kpi-card">
              <div className="elig-icon-box" style={{ marginBottom: 12 }}><k.Icon size={18} /></div>
              <div className="kpi-value mono">{k.value}</div>
              <div className="kpi-label">{k.label}</div>
              <div className="kpi-sub">{k.sub}</div>
            </div>
          ))}
        </div>

        {/* Nav */}
        <div className="tabs">
          {sections.map(({ id, label, Icon }) => (
            <button key={id} className={`tab ${activeSection === id ? 'active' : ''}`} onClick={() => setActiveSection(id)}>
              <Icon size={14} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {loading || !insights ? (
          <div className="skeleton" style={{ height: 360 }} />
        ) : (
          <>
            {activeSection === 'demand' && (
              <div className="ai-section fade-in-up">
                <div className="glass-card chart-card">
                  <h2 className="heading-md">Live Blood Group Demand vs Available Donors</h2>
                  <p className="text-muted" style={{ marginBottom: 22 }}>Active units requested vs currently available donors per blood group</p>
                  <ResponsiveContainer width="100%" height={320}>
                    <BarChart data={insights.bloodGroupDemand}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                      <XAxis dataKey="group" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" allowDecimals={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend />
                      <Bar dataKey="unitsNeeded" name="Units Needed" fill="#f43f5e" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="availableDonors" name="Available Donors" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="obs-grid">
                  {insights.aiObservations.map((obs, idx) => (
                    <div key={idx} className="card obs-card">
                      <div className="obs-blood mono">{obs.group}</div>
                      <div>
                        <span className={`badge ${obs.status === 'Critical' ? 'badge-red' : obs.status === 'Warning' || obs.status === 'Moderate' ? 'badge-orange' : 'badge-green'}`}>
                          <AlertTriangle size={11} /> {obs.status}
                        </span>
                        <p className="text-muted" style={{ fontSize: '0.86rem', marginTop: 6 }}>{obs.msg}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSection === 'trends' && (
              <div className="glass-card chart-card fade-in-up">
                <h2 className="heading-md">Donation Volume &amp; Next-Month AI Forecast</h2>
                <p className="text-muted" style={{ marginBottom: 22 }}>Includes live current month aggregation and projected next-month demand</p>
                <ResponsiveContainer width="100%" height={330}>
                  <LineChart data={insights.monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="month" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Line type="monotone" dataKey="donations" name="Donations" stroke="#10b981" strokeWidth={3} dot={{ r: 5 }} />
                    <Line type="monotone" dataKey="requests" name="Demand" stroke="#f43f5e" strokeWidth={3} dot={{ r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {activeSection === 'locations' && (
              <div className="glass-card chart-card fade-in-up">
                <h2 className="heading-md">City-Level Network Supply vs Requests</h2>
                <p className="text-muted" style={{ marginBottom: 22 }}>Registered donors and active blood requests across major cities</p>
                <ResponsiveContainer width="100%" height={330}>
                  <BarChart data={insights.cityStats}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="city" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" allowDecimals={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar dataKey="donors" name="Total Donors" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="requests" name="Blood Requests" fill="#f43f5e" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {activeSection === 'campaigns' && (
              <div className="glass-card chart-card fade-in-up">
                <h2 className="heading-md">Campaign Capacity &amp; Slot Utilization</h2>
                <p className="text-muted" style={{ marginBottom: 22 }}>Real-time slot occupancy across upcoming donation camps</p>
                <ResponsiveContainer width="100%" height={330}>
                  <BarChart data={insights.campaignParticipation}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="campaign" stroke="#94a3b8" />
                    <YAxis stroke="#94a3b8" />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar dataKey="slots" name="Total Slots" fill="#475569" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="registered" name="Booked Slots" fill="#fb923c" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {activeSection === 'suggested' && (
              <div className="grid-2 fade-in-up">
                {insights.suggestedCampaigns.map((s, idx) => (
                  <div key={idx} className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                      <span className="badge badge-red">{s.priority} Priority</span>
                      <span className="badge badge-blue mono">{s.bloodGroup}</span>
                    </div>
                    <h3 className="heading-md">{s.title}</h3>
                    <p className="text-muted" style={{ margin: '8px 0 12px', fontSize: '0.9rem' }}>
                      <MapPin size={14} style={{ display: 'inline', verticalAlign: 'middle' }} /> {s.city} — {s.reason}
                    </p>
                    <div className="badge badge-green">{s.expectedImpact}</div>
                  </div>
                ))}
              </div>
            )}

            {activeSection === 'matcher' && (
              <div className="glass-card fade-in-up">
                <h2 className="heading-md" style={{ marginBottom: 6 }}>Interactive AI Donor-Request Matcher</h2>
                <p className="text-muted" style={{ marginBottom: 20 }}>
                  Intelligent donor ranking across ABO/Rh compatibility, city proximity, availability, and 56-day donation cooldown.
                </p>
                <div className="sim-controls">
                  <div className="form-group">
                    <label className="form-label">Target Blood Group</label>
                    <select className="form-control" value={simGroup} onChange={(e) => setSimGroup(e.target.value)}>
                      {bloodTypes.map((g) => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Target City</label>
                    <select className="form-control" value={simCity} onChange={(e) => setSimCity(e.target.value)}>
                      {cities.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <button className="btn btn-primary" onClick={runSimulator} disabled={simLoading}>
                    <Bot size={16} />
                    <span>{simLoading ? 'Scoring Donors...' : 'Run AI Match'}</span>
                  </button>
                </div>

                {simResults && (
                  <div className="match-list" style={{ marginTop: 22 }}>
                    {simResults.matches.map((d) => (
                      <div key={d._id} className="match-row">
                        <div className="match-score-pill mono">{d.aiMatchScore}%</div>
                        <div style={{ flex: 1 }}>
                          <strong>{d.name}</strong> <span className="badge badge-red mono">{d.bloodGroup}</span>{' '}
                          <span className="text-muted" style={{ fontSize: '0.82rem' }}>({d.city})</span>
                          <div className="match-reasons">
                            {d.matchReasons.map((r, i) => <span key={i}>• {r}</span>)}
                          </div>
                        </div>
                        <a href={`tel:${d.phone}`} className="btn btn-outline btn-sm">Call</a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
