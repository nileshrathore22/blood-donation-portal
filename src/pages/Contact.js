import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Database,
  Loader2,
  Mail,
  MapPin,
  PhoneCall,
  Send,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import api from '../services/api';
import './Contact.css';

const categories = [
  'General Inquiry',
  'Emergency Blood Support',
  'Organize a Blood Camp',
  'Donor Verification',
  'Technical Feedback',
];

export default function Contact() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    category: 'General Inquiry',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [recentInquiries, setRecentInquiries] = useState([]);

  const fetchInquiries = async () => {
    try {
      const res = await api.getInquiries();
      setRecentInquiries(res.inquiries || []);
    } catch {
      // Ignore silent fetch error
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setResult(null);

    try {
      const res = await api.submitContact(form);
      setResult(res);
      setForm({
        name: '',
        email: '',
        phone: '',
        city: '',
        category: 'General Inquiry',
        subject: '',
        message: '',
      });
      fetchInquiries();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="contact-header">
          <div className="eyebrow">
            <Mail size={13} />
            <span>24/7 Support &amp; Coordination Desk</span>
          </div>
          <h1 className="heading-lg">
            Contact &amp; <span className="text-gradient">Emergency Coordination</span>
          </h1>
          <div className="divider" />
          <p className="text-muted" style={{ maxWidth: 680 }}>
            Send a message to our clinical coordination team for blood support, camp partnerships,
            or donor assistance and receive an instant confirmation email.
          </p>
        </div>

        <div className="contact-grid">
          <div className="glass-card contact-form-card">
            {result && (
              <div className="contact-success fade-in-up">
                <CheckCircle2 size={22} className="text-emerald" />
                <div>
                  <strong>Message Sent Successfully!</strong>
                  <p>
                    Reference ID: <code className="mono">{result.inquiry?._id}</code> •{' '}
                    <strong>
                      {result.emailStatus?.adminEmail?.sent || result.emailStatus?.userEmail?.sent
                        ? 'Confirmation email sent to your inbox'
                        : 'Inquiry received by our team'}
                    </strong>
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="reg-error">
                <AlertTriangle size={18} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="contact-form">
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    required
                    className="form-control"
                    placeholder="Your name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input
                    required
                    type="email"
                    className="form-control"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    type="tel"
                    className="form-control"
                    placeholder="10-digit mobile"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    className="form-control"
                    placeholder="e.g., Mumbai"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select
                    className="form-control"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Subject *</label>
                  <input
                    required
                    className="form-control"
                    placeholder="Brief summary of request"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginTop: 18 }}>
                <label className="form-label">Message *</label>
                <textarea
                  required
                  rows={5}
                  className="form-control"
                  placeholder="Share hospital name, required blood group, camp proposal, or feedback..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </div>

              <div style={{ marginTop: 22, display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 size={18} className="spin" />
                      <span>Sending Message...</span>
                    </>
                  ) : (
                    <>
                      <Send size={17} />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          <aside className="contact-side">
            <div className="glass-card contact-info-card">
              <h3 className="heading-md" style={{ marginBottom: 16 }}>Dispatch Channels</h3>
              <div className="dispatch-item">
                <PhoneCall size={18} className="text-red" />
                <div>
                  <strong>24/7 Emergency Helpline</strong>
                  <span className="mono">1800-11-2345</span>
                </div>
              </div>
              <div className="dispatch-item">
                <Mail size={18} className="text-red" />
                <div>
                  <strong>Support Email Desk</strong>
                  <span>nileshrathore1109@gmail.com</span>
                </div>
              </div>
              <div className="dispatch-item">
                <MapPin size={18} className="text-red" />
                <div>
                  <strong>National Coverage</strong>
                  <span>Mumbai, Delhi, Bangalore, Chennai, Pune &amp; more</span>
                </div>
              </div>
              <div className="dispatch-item">
                <ShieldCheck size={18} className="text-emerald" />
                <div>
                  <strong>Tracked Support Tickets</strong>
                  <span>Every inquiry receives a unique reference ID</span>
                </div>
              </div>
            </div>

            <div className="glass-card contact-log-card">
              <div className="log-head">
                <Database size={15} className="text-red" />
                <span>Recent Support Inquiries ({recentInquiries.length})</span>
              </div>
              {recentInquiries.length === 0 ? (
                <p className="text-muted" style={{ fontSize: '0.84rem' }}>
                  No inquiries submitted yet. Send a message using the form to reach our team.
                </p>
              ) : (
                <div className="inquiry-mini-list">
                  {recentInquiries.slice(0, 4).map((inq) => (
                    <div key={inq._id} className="inquiry-mini-item">
                      <div className="inq-mini-top">
                        <strong>{inq.subject}</strong>
                        <span className={`badge ${inq.emailSent ? 'badge-green' : 'badge-blue'}`}>
                          {inq.emailSent ? 'Email Sent' : 'Received'}
                        </span>
                      </div>
                      <span>{inq.name} • {inq.category}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
