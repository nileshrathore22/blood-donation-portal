import React, { useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis
} from 'recharts';
import { aiInsights } from '../data/mockData';
import './AIInsights.css';

const COLORS = ['#e63946','#ff6b81','#ff8c42','#f4a261','#e76f51','#2ec4b6','#3b82f6','#8b5cf6'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div style={{ background:'#1a1a2e', border:'1px solid rgba(230,57,70,0.3)', borderRadius:8, padding:'12px 16px' }}>
        <p style={{ color:'#e63946', fontWeight:700, marginBottom:6 }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color, fontSize:'0.88rem' }}>{p.name}: <strong>{p.value}</strong></p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AIInsights() {
  const [activeSection, setActiveSection] = useState('demand');
  const { bloodGroupDemand, monthlyTrend, cityStats, campaignParticipation, suggestedCampaigns } = aiInsights;

  const sections = [
    { id: 'demand',     label: '🩸 Blood Demand',   icon: '🩸' },
    { id: 'trends',     label: '📈 Monthly Trends',  icon: '📈' },
    { id: 'locations',  label: '📍 City Analytics',  icon: '📍' },
    { id: 'campaigns',  label: '🎯 Campaign Stats',   icon: '🎯' },
    { id: 'suggested',  label: '🤖 AI Suggestions',  icon: '🤖' },
  ];

  const priorityBadge = (p) => {
    const map = { Critical:'badge-red', High:'badge-orange', Medium:'badge-yellow' };
    return `badge ${map[p] || 'badge-blue'}`;
  };

  return (
    <div className="page-wrapper" style={{ paddingTop: 110 }}>
      <div className="container">

        {/* Header */}
        <div className="ai-header">
          <div>
            <div className="ai-label">🤖 Powered by Rule-based AI Analytics</div>
            <h1 className="heading-lg">AI Donation <span className="text-gradient">Insights</span></h1>
            <div className="divider" />
            <p className="text-muted">Data-driven insights from aggregate donor registrations to identify demand trends, popular locations, and campaign opportunities.</p>
          </div>
          <div className="ai-score-card">
            <div className="ai-score">87%</div>
            <div className="ai-score-label">Supply Coverage</div>
            <div className="progress-bar" style={{marginTop:8}}>
              <div className="progress-fill" style={{width:'87%'}} />
            </div>
            <p style={{fontSize:'0.78rem',color:'#9898b0',marginTop:6}}>National blood supply vs demand</p>
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="ai-kpis grid-4" style={{marginBottom:40}}>
          {[
            { label:'Most Requested', value:'O+', sub:'42 requests this month', icon:'🩸' },
            { label:'Donor Availability', value:'72%', sub:'Of donors available now', icon:'✅' },
            { label:'Top Donor City', value:'Delhi', sub:'920 active donors', icon:'📍' },
            { label:'Campaign Fill Rate', value:'78%', sub:'Average across all camps', icon:'🎯' },
          ].map((k, i) => (
            <div key={i} className="card ai-kpi-card">
              <div className="kpi-icon">{k.icon}</div>
              <div className="kpi-value">{k.value}</div>
              <div className="kpi-label">{k.label}</div>
              <div className="kpi-sub">{k.sub}</div>
            </div>
          ))}
        </div>

        {/* Section Nav */}
        <div className="ai-nav">
          {sections.map(s => (
            <button key={s.id} className={`ai-nav-btn ${activeSection === s.id ? 'active' : ''}`}
              onClick={() => setActiveSection(s.id)}>{s.label}</button>
          ))}
        </div>

        {/* ── BLOOD DEMAND ── */}
        {activeSection === 'demand' && (
          <div className="ai-section fade-in-up">
            <div className="glass-card chart-card">
              <h2 className="heading-md">Blood Group Demand vs Donor Availability</h2>
              <p className="text-muted" style={{marginBottom:24}}>Frequently requested blood groups vs number of available donors</p>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={bloodGroupDemand} margin={{ top:5, right:20, left:0, bottom:5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="group" stroke="#9898b0" tick={{ fill:'#9898b0', fontSize:12 }} />
                  <YAxis stroke="#9898b0" tick={{ fill:'#9898b0', fontSize:12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ color:'#9898b0', paddingTop:16 }} />
                  <Bar dataKey="requests" name="Requests" fill="#e63946" radius={[4,4,0,0]} />
                  <Bar dataKey="donors"   name="Donors"   fill="#3b82f6" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="demand-insights">
              <h3 className="heading-sm" style={{marginBottom:16}}>🤖 AI Observations</h3>
              {[
                { group:'O-', status:'Critical', msg:'Severe shortage — only 10 donors for 25 requests (40% coverage)' },
                { group:'O+', status:'Moderate', msg:'High demand — 38 donors for 42 requests. Needs 10% more donors' },
                { group:'AB-', status:'Low', msg:'Rare group with consistent shortage. Targeted recruitment needed' },
                { group:'A+', status:'Good', msg:'85% coverage — healthy supply with minor gaps' },
              ].map((obs, i) => (
                <div key={i} className="card obs-card">
                  <div className="obs-blood">{obs.group}</div>
                  <div>
                    <span className={`badge ${obs.status==='Critical'?'badge-red':obs.status==='Moderate'?'badge-orange':obs.status==='Low'?'badge-yellow':'badge-green'}`}>{obs.status}</span>
                    <p style={{fontSize:'0.9rem',color:'#9898b0',marginTop:6}}>{obs.msg}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── MONTHLY TRENDS ── */}
        {activeSection === 'trends' && (
          <div className="ai-section fade-in-up">
            <div className="glass-card chart-card">
              <h2 className="heading-md">Donor Availability Trends</h2>
              <p className="text-muted" style={{marginBottom:24}}>Monthly donation counts vs blood requests over the past 6 months</p>
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={monthlyTrend} margin={{ top:5, right:20, left:0, bottom:5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="month" stroke="#9898b0" tick={{ fill:'#9898b0', fontSize:12 }} />
                  <YAxis stroke="#9898b0" tick={{ fill:'#9898b0', fontSize:12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ color:'#9898b0', paddingTop:16 }} />
                  <Line type="monotone" dataKey="donations" name="Donations" stroke="#e63946" strokeWidth={3} dot={{ fill:'#e63946', r:5 }} activeDot={{ r:8 }} />
                  <Line type="monotone" dataKey="requests"  name="Requests"  stroke="#3b82f6" strokeWidth={3} dot={{ fill:'#3b82f6', r:5 }} activeDot={{ r:8 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="glass-card" style={{marginTop:24,padding:24}}>
              <h3 className="heading-sm" style={{marginBottom:12}}>📊 Trend Analysis</h3>
              <div className="grid-2">
                {[
                  { title:'Rising Trend', desc:'Donations have grown 58% from Jun to Nov 2026, showing strong awareness campaigns.', icon:'📈', color:'#22c55e' },
                  { title:'Demand Gap', desc:'September saw requests exceed donations — typically tied to festive season road accidents.', icon:'⚠️', color:'#eab308' },
                  { title:'Best Month', desc:'November 2026 recorded highest donations (190 units) in the tracked period.', icon:'🏆', color:'#e63946' },
                  { title:'Forecast', desc:'December may see a 15-20% drop in donations due to holiday season. Pre-emptive camps recommended.', icon:'🔮', color:'#8b5cf6' },
                ].map((t, i) => (
                  <div key={i} className="trend-insight-card glass-card">
                    <span style={{fontSize:'1.5rem'}}>{t.icon}</span>
                    <div>
                      <strong style={{color:t.color}}>{t.title}</strong>
                      <p style={{fontSize:'0.88rem',color:'#9898b0',marginTop:4}}>{t.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── CITY ANALYTICS ── */}
        {activeSection === 'locations' && (
          <div className="ai-section fade-in-up">
            <div className="glass-card chart-card">
              <h2 className="heading-md">Popular Donation Locations</h2>
              <p className="text-muted" style={{marginBottom:24}}>Donor and camp activity by city</p>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={cityStats} layout="vertical" margin={{ top:5, right:20, left:60, bottom:5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis type="number" stroke="#9898b0" tick={{ fill:'#9898b0', fontSize:12 }} />
                  <YAxis type="category" dataKey="city" stroke="#9898b0" tick={{ fill:'#9898b0', fontSize:12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ color:'#9898b0', paddingTop:16 }} />
                  <Bar dataKey="donors"   name="Donors"   fill="#e63946" radius={[0,4,4,0]} />
                  <Bar dataKey="requests" name="Requests" fill="#ff8c42" radius={[0,4,4,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="city-cards" style={{marginTop:24}}>
              {cityStats.map((c, i) => {
                const coverage = Math.round((c.donors / c.requests) * 100);
                return (
                  <div key={i} className="card city-stat-card">
                    <div className="city-stat-name">{c.city}</div>
                    <div className="city-stat-row">
                      <div><span>Camps</span><strong>{c.camps}</strong></div>
                      <div><span>Donors</span><strong>{c.donors}</strong></div>
                      <div><span>Requests</span><strong>{c.requests}</strong></div>
                    </div>
                    <div style={{marginTop:12}}>
                      <div style={{display:'flex',justifyContent:'space-between',marginBottom:6,fontSize:'0.82rem'}}>
                        <span className="text-muted">Coverage</span>
                        <span style={{color: coverage>=90?'#22c55e':coverage>=70?'#eab308':'#e63946',fontWeight:700}}>{coverage}%</span>
                      </div>
                      <div className="progress-bar"><div className="progress-fill" style={{width:`${Math.min(coverage,100)}%`}} /></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── CAMPAIGN STATS ── */}
        {activeSection === 'campaigns' && (
          <div className="ai-section fade-in-up">
            <div className="glass-card chart-card">
              <h2 className="heading-md">Campaign Participation Patterns</h2>
              <p className="text-muted" style={{marginBottom:24}}>Registrations vs actual attendance vs units collected</p>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={campaignParticipation} margin={{ top:5, right:20, left:0, bottom:40 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="campaign" stroke="#9898b0" tick={{ fill:'#9898b0', fontSize:11, angle:-15, textAnchor:'end' }} />
                  <YAxis stroke="#9898b0" tick={{ fill:'#9898b0', fontSize:12 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ color:'#9898b0', paddingTop:16 }} />
                  <Bar dataKey="registered" name="Registered" fill="#8b5cf6" radius={[4,4,0,0]} />
                  <Bar dataKey="attended"   name="Attended"   fill="#e63946" radius={[4,4,0,0]} />
                  <Bar dataKey="units"      name="Units Collected" fill="#22c55e" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="glass-card" style={{marginTop:24,padding:24}}>
              <h3 className="heading-sm" style={{marginBottom:16}}>🎯 Key Findings</h3>
              <div className="campaign-findings">
                <div className="finding-item">📊 Average attendance rate: <strong style={{color:'#e63946'}}>90%</strong> of registered donors actually show up</div>
                <div className="finding-item">🩸 Unit collection efficiency: <strong style={{color:'#22c55e'}}>~91%</strong> of attendees successfully donate</div>
                <div className="finding-item">📍 Delhi Donor Fest has highest participation (110 registered, 90 units)</div>
                <div className="finding-item">⚠️ Hyderabad Hero Drive shows low registration — needs promotion boost</div>
              </div>
            </div>
          </div>
        )}

        {/* ── AI SUGGESTIONS ── */}
        {activeSection === 'suggested' && (
          <div className="ai-section fade-in-up">
            <div className="ai-suggest-header glass-card" style={{marginBottom:24}}>
              <div className="ai-brain">🧠</div>
              <div>
                <h2 className="heading-md">AI-Suggested Donation Campaigns</h2>
                <p className="text-muted">Rule-based AI analyzes aggregate supply/demand patterns to recommend targeted campaigns. No individual donor eligibility is assessed.</p>
              </div>
            </div>
            <div className="suggested-list">
              {suggestedCampaigns.map((s, i) => (
                <div key={i} className="card suggested-card fade-in-up" style={{ animationDelay:`${i*0.1}s` }}>
                  <div className="suggested-priority">
                    <span className={priorityBadge(s.priority)}>{s.priority} Priority</span>
                    <div className="suggested-blood-badge">{s.bloodGroup}</div>
                  </div>
                  <h3 className="suggested-title">{s.title}</h3>
                  <div className="suggested-meta">
                    <span>📍 {s.city}</span>
                    <span>💡 {s.reason}</span>
                  </div>
                  <div className="suggested-ai-label">🤖 AI Recommendation</div>
                </div>
              ))}
            </div>

            <div className="glass-card ai-disclaimer" style={{marginTop:32}}>
              <strong>⚠️ AI Disclaimer</strong>
              <p>These suggestions are generated using rule-based analysis of aggregate (non-personal) data including blood group demand trends, geographic distribution of donors, and historical campaign participation rates. No individual health data, donor eligibility, or personal information is used or assessed. This is a simulation for educational purposes only.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
