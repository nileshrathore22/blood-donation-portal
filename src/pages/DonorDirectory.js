import React, { useState } from 'react';
import { donors, bloodTypes, cities } from '../data/mockData';
import './DonorDirectory.css';

export default function DonorDirectory() {
  const [filterGroup, setFilterGroup] = useState('All');
  const [filterCity, setFilterCity]   = useState('All');
  const [filterAvail, setFilterAvail] = useState('All');
  const [search, setSearch]           = useState('');

  const filtered = donors.filter(d => {
    const matchGroup = filterGroup === 'All' || d.bloodGroup === filterGroup;
    const matchCity  = filterCity  === 'All' || d.city === filterCity;
    const matchAvail = filterAvail === 'All' || (filterAvail === 'Available' ? d.available : !d.available);
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) ||
                        d.city.toLowerCase().includes(search.toLowerCase());
    return matchGroup && matchCity && matchAvail && matchSearch;
  });

  const resetFilters = () => { setFilterGroup('All'); setFilterCity('All'); setFilterAvail('All'); setSearch(''); };

  return (
    <div className="page-wrapper" style={{ paddingTop: 110 }}>
      <div className="container">

        {/* Page Header */}
        <div className="dir-header">
          <div>
            <h1 className="heading-lg">Donor <span className="text-gradient">Directory</span></h1>
            <div className="divider" />
            <p className="text-muted">Find registered blood donors near you. Filter by blood group, city or availability.</p>
          </div>
          <div className="dir-stats">
            <div className="dir-stat">
              <span className="dir-stat-value">{donors.length}</span>
              <span className="dir-stat-label">Total Donors</span>
            </div>
            <div className="dir-stat">
              <span className="dir-stat-value">{donors.filter(d => d.available).length}</span>
              <span className="dir-stat-label">Available Now</span>
            </div>
            <div className="dir-stat">
              <span className="dir-stat-value">{filtered.length}</span>
              <span className="dir-stat-label">Filtered Results</span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="glass-card filters-panel">
          <div className="filters-row">
            <div className="form-group" style={{flex:2}}>
              <label className="form-label">🔍 Search Donor</label>
              <input id="search-donor" className="form-control" placeholder="Search by name or city..."
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">🩸 Blood Group</label>
              <select id="filter-blood-group" className="form-control" value={filterGroup} onChange={e => setFilterGroup(e.target.value)}>
                <option>All</option>
                {bloodTypes.map(g => <option key={g}>{g}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">📍 City</label>
              <select id="filter-city" className="form-control" value={filterCity} onChange={e => setFilterCity(e.target.value)}>
                <option>All</option>
                {cities.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">✅ Availability</label>
              <select id="filter-availability" className="form-control" value={filterAvail} onChange={e => setFilterAvail(e.target.value)}>
                <option>All</option>
                <option>Available</option>
                <option>Not Available</option>
              </select>
            </div>
            <button className="btn btn-ghost" style={{alignSelf:'flex-end'}} onClick={resetFilters}>Reset</button>
          </div>

          {/* Blood group quick filter */}
          <div className="blood-filter-row">
            <span className="form-label">Quick select:</span>
            {['All', ...bloodTypes].map(g => (
              <button key={g} className={`blood-chip ${filterGroup === g ? 'active' : ''}`}
                style={{width:'auto',padding:'4px 12px',borderRadius:'6px'}}
                onClick={() => setFilterGroup(g)}>{g}</button>
            ))}
          </div>
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="no-results">
            <div className="no-results-icon">🔍</div>
            <h3>No donors found</h3>
            <p>Try adjusting your filters or search term.</p>
            <button className="btn btn-outline" onClick={resetFilters}>Clear Filters</button>
          </div>
        ) : (
          <div className="donors-grid">
            {filtered.map((donor, i) => (
              <div key={donor.id} className="card donor-card fade-in-up" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="donor-avatar">
                  {donor.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="donor-blood-badge">{donor.bloodGroup}</div>
                <h3 className="donor-name">{donor.name}</h3>
                <div className="donor-meta">
                  <span>📍 {donor.city}</span>
                  <span>🎂 Age {donor.age}</span>
                </div>
                <div className="donor-donations">
                  <span>💉 {donor.donations} donations</span>
                  <span>📅 Last: {new Date(donor.lastDonated).toLocaleDateString('en-IN',{month:'short',year:'numeric'})}</span>
                </div>
                <span className={`badge ${donor.available ? 'badge-green' : 'badge-red'}`} style={{margin:'12px 0'}}>
                  {donor.available ? '✅ Available' : '⛔ Unavailable'}
                </span>
                {donor.available && (
                  <a href={`tel:${donor.phone}`} className="btn btn-outline btn-sm" style={{width:'100%',justifyContent:'center'}}>
                    📞 Contact Donor
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
