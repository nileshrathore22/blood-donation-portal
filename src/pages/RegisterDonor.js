import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Database,
  Loader2,
  MailCheck,
  ShieldCheck,
  Sparkles,
  UserPlus,
  AlertTriangle,
} from 'lucide-react';
import api from '../services/api';
import './RegisterDonor.css';

export default function RegisterDonor() {
  const [fields, setFields] = useState([]);
  const [formData, setFormData] = useState({});
  const [loadingSchema, setLoadingSchema] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadSchema() {
      try {
        const data = await api.getFormConfig();
        if (!active) return;
        const schemaFields = data.donorRegistrationFields || [];
        setFields(schemaFields);

        const initial = {};
        schemaFields.forEach((f) => {
          if (f.defaultValue !== undefined) initial[f.name] = f.defaultValue;
          else if (f.type === 'checkbox') initial[f.name] = false;
          else initial[f.name] = '';
        });
        setFormData(initial);
      } catch (err) {
        if (active) setError(`Unable to load registration form (${err.message}). Please try again.`);
      } finally {
        if (active) setLoadingSchema(false);
      }
    }
    loadSchema();
    return () => {
      active = false;
    };
  }, []);

  const groupedSections = useMemo(() => {
    const map = {};
    fields.forEach((f) => {
      const sec = f.section || 'General Information';
      if (!map[sec]) map[sec] = [];
      map[sec].push(f);
    });
    return Object.entries(map);
  }, [fields]);

  const eligibilityPreview = useMemo(() => {
    const age = Number(formData.age);
    const weight = Number(formData.weight);
    const ageOk = !formData.age || (age >= 18 && age <= 65);
    const weightOk = !formData.weight || weight >= 50;

    let cooldownOk = true;
    let daysSince = null;
    if (formData.lastDonated) {
      daysSince = Math.floor((Date.now() - new Date(formData.lastDonated).getTime()) / (1000 * 60 * 60 * 24));
      cooldownOk = daysSince >= 56;
    }
    return { ageOk, weightOk, cooldownOk, daysSince };
  }, [formData.age, formData.weight, formData.lastDonated]);

  const handleChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);

    if (!formData.consent) {
      setError('Please check the consent box to complete donor registration.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.registerDonor(formData);
      setResult(res);
      localStorage.setItem('bdp_donor_profile', JSON.stringify(res.donor));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="reg-header">
          <div>
            <div className="eyebrow">
              <Database size={13} />
              <span>Verified Volunteer Onboarding</span>
            </div>
            <h1 className="heading-lg">
              Register as a <span className="text-gradient">Verified Donor</span>
            </h1>
            <div className="divider" />
            <p className="text-muted">
              Complete your donor profile below to join the active coordination network and receive
              your official Donor Card straight to your email.
            </p>
          </div>
          <Link to="/directory" className="btn btn-outline">
            View Live Directory
          </Link>
        </div>

        {result && (
          <div className="reg-success glass-card fade-in-up">
            <div className="reg-success-top">
              <div className="reg-success-icon">
                <CheckCircle2 size={26} />
              </div>
              <div>
                <h2 className="heading-md">{result.message}</h2>
                <p className="text-muted">
                  Thank you, <strong>{result.donor?.name}</strong> ({result.donor?.bloodGroup}). Your profile is now active in the donor directory.
                </p>
              </div>
            </div>
            <div className="reg-status-pills">
              <span className="badge badge-green">
                <Database size={13} /> Donor ID: <code className="mono">{result.donor?._id}</code>
              </span>
              <span className={`badge ${result.emailStatus?.donorEmail?.sent ? 'badge-blue' : 'badge-orange'}`}>
                <MailCheck size={13} />
                {result.emailStatus?.donorEmail?.sent
                  ? `Donor Card Sent to ${result.donor?.email}`
                  : 'Confirmation Email Queued'}
              </span>
              <span className={`badge ${result.emailStatus?.adminEmail?.sent ? 'badge-green' : 'badge-orange'}`}>
                <MailCheck size={13} />
                {result.emailStatus?.adminEmail?.sent
                  ? 'Coordination Desk Notified'
                  : 'Profile Active'}
              </span>
            </div>
            <div className="reg-success-actions">
              <Link to="/directory" className="btn btn-primary btn-sm">See Yourself in Directory</Link>
              <button className="btn btn-ghost btn-sm" onClick={() => setResult(null)}>Register Another Donor</button>
            </div>
          </div>
        )}

        {error && (
          <div className="reg-error">
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}

        <div className="reg-layout">
          <div className="reg-form-wrap glass-card">
            {loadingSchema ? (
              <div style={{ display: 'grid', gap: 16 }}>
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="skeleton" style={{ height: 54 }} />
                ))}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="reg-dynamic-form">
                {groupedSections.map(([sectionTitle, sectionFields]) => (
                  <div key={sectionTitle} className="reg-section-block">
                    <h3 className="reg-section-title">{sectionTitle}</h3>
                    <div className="reg-fields-grid">
                      {sectionFields.map((field) => (
                        <div
                          key={field.name}
                          className={`form-group ${field.colSpan === 2 ? 'col-span-2' : ''}`}
                        >
                          {field.type !== 'checkbox' && (
                            <label className="form-label" htmlFor={`donor-${field.name}`}>
                              {field.label} {field.required && <span className="req-star">*</span>}
                            </label>
                          )}

                          {field.type === 'select' ? (
                            <select
                              id={`donor-${field.name}`}
                              className="form-control"
                              required={field.required}
                              value={formData[field.name] ?? ''}
                              onChange={(e) => handleChange(field.name, e.target.value)}
                            >
                              {field.placeholder && <option value="">{field.placeholder}</option>}
                              {(field.options || []).map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                          ) : field.type === 'textarea' ? (
                            <textarea
                              id={`donor-${field.name}`}
                              className="form-control"
                              rows={3}
                              required={field.required}
                              placeholder={field.placeholder}
                              value={formData[field.name] ?? ''}
                              onChange={(e) => handleChange(field.name, e.target.value)}
                            />
                          ) : field.type === 'checkbox' ? (
                            <label className="checkbox-row" htmlFor={`donor-${field.name}`}>
                              <input
                                id={`donor-${field.name}`}
                                type="checkbox"
                                checked={Boolean(formData[field.name])}
                                onChange={(e) => handleChange(field.name, e.target.checked)}
                              />
                              <div>
                                <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                                  {field.label} {field.required && <span className="req-star">*</span>}
                                </div>
                                {field.helperText && (
                                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                                    {field.helperText}
                                  </div>
                                )}
                              </div>
                            </label>
                          ) : (
                            <input
                              id={`donor-${field.name}`}
                              type={field.type || 'text'}
                              className="form-control"
                              required={field.required}
                              min={field.min}
                              max={field.max}
                              pattern={field.pattern}
                              placeholder={field.placeholder}
                              value={formData[field.name] ?? ''}
                              onChange={(e) => handleChange(field.name, e.target.value)}
                            />
                          )}

                          {field.helperText && field.type !== 'checkbox' && (
                            <span className="field-helper">{field.helperText}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                <div className="reg-submit-bar">
                  <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                    {submitting ? (
                      <>
                        <Loader2 size={18} className="spin" />
                        <span>Completing Registration...</span>
                      </>
                    ) : (
                      <>
                        <UserPlus size={18} />
                        <span>Complete Donor Registration</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right: Live Clinical Eligibility Sidebar */}
          <aside className="reg-sidebar">
            <div className="glass-card reg-side-card">
              <div className="side-card-head">
                <Sparkles size={16} className="text-red" />
                <span>Live AI Screening Preview</span>
              </div>
              <div className="screening-list">
                <div className={`screen-item ${eligibilityPreview.ageOk ? 'ok' : 'warn'}`}>
                  <span>Age Window (18–65)</span>
                  <strong>{formData.age ? `${formData.age} yrs` : 'Pending'}</strong>
                </div>
                <div className={`screen-item ${eligibilityPreview.weightOk ? 'ok' : 'warn'}`}>
                  <span>Weight Threshold (50+ kg)</span>
                  <strong>{formData.weight ? `${formData.weight} kg` : 'Pending'}</strong>
                </div>
                <div className={`screen-item ${eligibilityPreview.cooldownOk ? 'ok' : 'warn'}`}>
                  <span>56-Day Cooldown</span>
                  <strong>
                    {eligibilityPreview.daysSince === null
                      ? 'First-Time / Eligible'
                      : eligibilityPreview.cooldownOk
                      ? `${eligibilityPreview.daysSince}d Cleared`
                      : `${56 - eligibilityPreview.daysSince}d Left`}
                  </strong>
                </div>
              </div>
            </div>

            <div className="glass-card reg-side-card">
              <div className="side-card-head">
                <ShieldCheck size={16} className="text-emerald" />
                <span>What Happens On Submit</span>
              </div>
              <ul className="side-steps">
                <li><strong>1.</strong> Screened against clinical age, weight, and cooldown criteria.</li>
                <li><strong>2.</strong> Official Donor Card delivered straight to your email inbox.</li>
                <li><strong>3.</strong> Instantly discoverable for nearby emergency blood matches.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
