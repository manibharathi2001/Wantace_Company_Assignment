const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = data.error || 'Something went wrong. Please try again.';
    const error = new Error(message);
    error.status = response.status;
    error.details = data.details;
    throw error;
  }

  return data;
}

export function fetchConfig() {
  return request('/api/config');
}

export function submitLead(payload) {
  return request('/api/leads', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function login(email, password) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function fetchAdminConfig(token) {
  return request('/api/admin/config', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function updateAdminConfig(token, payload) {
  return request('/api/admin/config', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
}

export function fetchAdminLeads(token) {
  return request('/api/admin/leads', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function getStoredToken() {
  return localStorage.getItem('northline_token');
}

export function setStoredToken(token) {
  localStorage.setItem('northline_token', token);
}

export function clearStoredToken() {
  localStorage.removeItem('northline_token');
}
