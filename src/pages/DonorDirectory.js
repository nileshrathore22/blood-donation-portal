import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  CheckCircle2,
  Droplet,
  MapPin,
  PhoneCall,
  RefreshCw,
  RotateCcw,
  Search,
  UserPlus,
  XCircle,
} from 'lucide-react';
import api from '../services/api';
import { bloodTypes as fallbackGroups, cities as fallbackCities } from '../data/mockData';
import './DonorDirectory.css';

export default function DonorDirectory() {
  const [searchParams] = useSearchParams();
  const [donors, setDonors] = useState([]);
  const [stats, setStats] = useState({ total: 0, available: 0, filtered: 0 });
  const [bloodTypes, setBloodTypes] = useState(fallbackGroups);
  const [cities, setCities] = useState(fallbackCities);
  const [filterGroup, setFilterGroup] = useState(searchParams.get('group') || 'All');
  const [filterCity, setFilterCity] = useState('All');
  const [filterAvail, setFilterAvail] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getFormConfig().then((cfg) => {
      if (cfg.bloodTypes) setBloodTypes(cfg.bloodTypes);
      if (cfg.cities) setCities(cfg.cities);
    }).catch(() => {});
  }, []);

  const fetchDonors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filterGroup !== 'All') params.bloodGroup = filterGroup;
      if (filterCity !== 'All') params.city = filterCity;
      if (filterAvail !== 'All') params.available = filterAvail === 'Available' ? 'true' : 'false';
      if (search.trim()) params.search = search.trim();

      const res = await api.getDonors(params);
      setDonors(res.donors || []);
      setStats(res.stats || { total: 0, available: 0, filtered: 0 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filterGroup, filterCity, filterAvail, search]);

  useEffect(() => {
    const t = setTimeout(fetchDonors, 180);
    return () => clearTimeout(t);
  }, [fetchDonors]);

  const resetFilters = () => {
    setFilterGroup('All');
    setFilterCity('All');
    setFilterAvail('All');
    setSearch('');
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="dir-header">
          <div>
            <div className="eyebrow">Live MongoDB Donor Registry</div>
            <h1 className="heading-lg">Donor <span className="text-gradient">Directory</span></h1>
            <div className="divider" />
            <p className="text-muted">Search verified donors persisted in MongoDB by blood group, city, or readiness.</p>
          </div>

          <div className="dir-right-col">
            <div className="dir-stats">
              <div className="dir-stat">
                <span className="dir-stat-value mono">{stats.total}</span>
                <span className="dir-stat-label">Total Donors</span>
              </div>
              <div className="dir-stat">
                <span className="dir-stat-value mono text-emerald">{stats.available}</span>
                <span className="dir-stat-label">Ready Now</span>
              </div>
              <div className="dir-stat">
                <span className="dir-stat-value mono text-pink">{stats.filtered}</span>
                <span className="dir-stat-label">Showing</span>
              </div>
            </div>
            <Link to="/register" className="btn btn-primary btn-sm">
              <UserPlus size={15} />
              <span>Register as Donor</span>
            </Link>
          </div>
        </div>

        {/* Filters */}
        <div className="glass-card filters-panel">
          <div className="filters-row">
            <div className="form-group" style={{ flex: 2 }}>
              <label className="form-label">Search Donor</label>
              <div className="input-icon-wrap">
                <Search size={16} className="input-icon" />
                <input
                  id="search-donor"
                  className="form-control with-icon"
                  placeholder="Search by name, city, or locality..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Blood Group</label>
              <select
                id="filter-blood-group"
                className="form-control"
                value={filterGroup}
                onChange={(e) => setFilterGroup(e.target.value)}
              >
                <option value="All">All Groups</option>
                {bloodTypes.map((g) => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">City</label>
              <select
                id="filter-city"
                className="form-control"
                value={filterCity}
                onChange={(e) => setFilterCity(e.target.value)}
              >
                <option value="All">All Cities</option>
                {cities.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Availability</label>
              <select
                id="filter-availability"
                className="form-control"
                value={filterAvail}
                onChange={(e) => setFilterAvail(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Available">Available</option>
                <option value="Not Available">Unavailable</option>
              </select>
            </div>

            <div className="filter-actions">
              <button className="btn btn-ghost" onClick={resetFilters} title="Reset filters">
                <RotateCcw size={15} />
                <span>Reset</span>
              </button>
              <button className="btn btn-ghost" onClick={fetchDonors} title="Refresh from MongoDB">
                <RefreshCw size={15} />
              </button>
            </div>
          </div>

          <div className="blood-filter-row">
            <span className="form-label">Quick Filter:</span>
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
        </div>

        {error && (
          <div className="reg-error" style={{ marginTop: 20 }}>
            <span>Error loading donors: {error}</span>
          </div>
        )}

        {loading ? (
          <div className="donors-grid" style={{ marginTop: 28 }}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="skeleton" style={{ height: 240 }} />
            ))}
          </div>
        ) : donors.length === 0 ? (
          <div className="no-results glass-card">
            <Search size={36} className="text-muted" />
            <h3>No Matching Donors Found</h3>
            <p className="text-muted">Adjust filters or register a new donor to expand the network.</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-outline" onClick={resetFilters}>Clear Filters</button>
              <Link to="/register" className="btn btn-primary">Register New Donor</Link>
            </div>
          </div>
        ) : (
          <div className="donors-grid">
            {donors.map((donor, i) => {
              const initials = donor.name
                .split(' ')
                .filter(Boolean)
                .slice(0, 2)
                .map((n) => n[0].toUpperCase())
                .join('');
              return (
                <div
                  key={donor._id}
                  className="card donor-card fade-in-up"
                  style={{ animationDelay: `${Math.min(i, 8) * 0.04}s` }}
                >
                  <div className="donor-card-top">
                    <div className="donor-avatar">{initials}</div>
                    <div className="donor-blood-badge mono">{donor.bloodGroup}</div>
                  </div>

                  <h3 className="donor-name">{donor.name}</h3>

                  <div className="donor-meta">
                    <span><MapPin size={14} /> {donor.city}{donor.area ? `, ${donor.area}` : ''}</span>
                    <span>Age {donor.age} • {donor.weight || 60} kg</span>
                  </div>

                  <div className="donor-donations">
                    <span><Droplet size={13} /> {donor.donations || 0} donations</span>
                    <span>
                      <Calendar size={13} />{' '}
                      {donor.lastDonated
                        ? new Date(donor.lastDonated).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
                        : 'First-time ready'}
                    </span>
                  </div>

                  <div className="donor-card-footer">
                    <span className={`badge ${donor.available ? 'badge-green' : 'badge-red'}`}>
                      {donor.available ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                      {donor.available ? 'Available' : 'Unavailable'}
                    </span>

                    <a href={`tel:${donor.phone}`} className="btn btn-outline btn-sm">
                      <PhoneCall size={13} />
                      <span>Call</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
