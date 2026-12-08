const API_BASE = process.env.REACT_APP_API_URL || '/api';

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs || 25000);

  const config = {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    signal: controller.signal,
    ...options,
  };

  try {
    const res = await fetch(url, config);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || data.details || `Request failed (${res.status})`);
    }
    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Server took too long to respond. Please try again in a few seconds.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  getHealth: () => request('/health'),
  getFormConfig: () => request('/config/form-fields'),

  // Donors
  getDonors: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/donors${qs ? `?${qs}` : ''}`);
  },
  lookupDonor: (email) => request(`/donors/lookup?email=${encodeURIComponent(email)}`),
  registerDonor: (payload) => request('/donors', { method: 'POST', body: JSON.stringify(payload) }),
  updateDonor: (id, payload) => request(`/donors/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),

  // Blood Requests
  getRequests: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/requests${qs ? `?${qs}` : ''}`);
  },
  createRequest: (payload) => request('/requests', { method: 'POST', body: JSON.stringify(payload) }),
  updateRequestStatus: (id, status) =>
    request(`/requests/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  // Campaigns
  getCampaigns: (city) => request(`/campaigns${city && city !== 'All' ? `?city=${encodeURIComponent(city)}` : ''}`),
  getCampaignRegistrations: () => request('/campaigns/registrations'),
  registerCampaign: (campId, payload) =>
    request(`/campaigns/${campId}/register`, { method: 'POST', body: JSON.stringify(payload) }),
  markRegistrationAttended: (regId) =>
    request(`/campaigns/registrations/${regId}/attend`, { method: 'PATCH' }),

  // Contact & Support
  getInquiries: () => request('/contact'),
  submitContact: (payload) => request('/contact', { method: 'POST', body: JSON.stringify(payload) }),

  // AI Endpoints
  getAIInsights: () => request('/ai/insights'),
  matchDonors: (payload) => request('/ai/match-donors', { method: 'POST', body: JSON.stringify(payload) }),
  chatAI: (message, history = []) =>
    request('/ai/chat', { method: 'POST', body: JSON.stringify({ message, history }) }),
};

export default api;
