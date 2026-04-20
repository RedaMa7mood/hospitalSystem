/**
 * api.js — Central HTTP client for all API calls.
 * Reads token from localStorage and attaches Authorization header.
 */

const BASE_URL = 'http://localhost:5000/api';

const getToken = () => localStorage.getItem('hms_token');

const apiFetch = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
  const data = await res.json();

  if (!res.ok) {
    const message = data.message || `Error ${res.status}`;
    throw Object.assign(new Error(message), { status: res.status, data });
  }
  return data;
};

// ─── Auth ─────────────────────────────────────────────────────
const API = {
  auth: {
    login:    (body) => apiFetch('/auth/login',    { method: 'POST', body: JSON.stringify(body) }),
    register: (body) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    me:       ()     => apiFetch('/auth/me'),
  },

  patients: {
    getAll:  (q = '') => apiFetch(`/patients?q=${encodeURIComponent(q)}`),
    getOne:  (id)     => apiFetch(`/patients/${id}`),
    create:  (body)   => apiFetch('/patients',    { method: 'POST', body: JSON.stringify(body) }),
    update:  (id, b)  => apiFetch(`/patients/${id}`, { method: 'PUT',  body: JSON.stringify(b) }),
    delete:  (id)     => apiFetch(`/patients/${id}`, { method: 'DELETE' }),
  },

  doctors: {
    getAll:  ()      => apiFetch('/doctors'),
    getOne:  (id)    => apiFetch(`/doctors/${id}`),
    create:  (body)  => apiFetch('/doctors',    { method: 'POST', body: JSON.stringify(body) }),
    update:  (id, b) => apiFetch(`/doctors/${id}`, { method: 'PUT', body: JSON.stringify(b) }),
  },

  appointments: {
    getAll:    (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return apiFetch(`/appointments${qs ? '?' + qs : ''}`);
    },
    book:     (body) => apiFetch('/appointments',           { method: 'POST',  body: JSON.stringify(body) }),
    cancel:   (id)   => apiFetch(`/appointments/${id}/cancel`,   { method: 'PATCH' }),
    complete: (id)   => apiFetch(`/appointments/${id}/complete`, { method: 'PATCH' }),
  },

  bills: {
    getAll:   (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return apiFetch(`/bills${qs ? '?' + qs : ''}`);
    },
    create:  (body) => apiFetch('/bills',           { method: 'POST',  body: JSON.stringify(body) }),
    markPaid:(id)   => apiFetch(`/bills/${id}/pay`,    { method: 'PATCH' }),
    cancel:  (id)   => apiFetch(`/bills/${id}/cancel`, { method: 'PATCH' }),
  },
};

// ─── Helpers available globally ────────────────────────────────
const getStoredUser = () => {
  try { return JSON.parse(localStorage.getItem('hms_user')); } catch { return null; }
};

const requireAuth = () => {
  if (!getToken()) { window.location.href = '/login.html'; }
};

const setupLogout = () => {
  const btn = document.getElementById('logout-btn');
  if (btn) btn.addEventListener('click', () => {
    localStorage.removeItem('hms_token');
    localStorage.removeItem('hms_user');
    window.location.href = '/login.html';
  });
};

const setSidebarUser = () => {
  const user = getStoredUser();
  const el = document.getElementById('sidebar-user');
  if (el && user) {
    el.innerHTML = `<strong>${user.name}</strong><br><small style="text-transform:capitalize">${user.role}</small>`;
  }
};

const statusBadge = (status) =>
  `<span class="badge badge-${status}">${status}</span>`;

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB') : '—';
const fmtMoney = (n) => `$${parseFloat(n).toFixed(2)}`;
