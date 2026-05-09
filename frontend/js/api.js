// ── API helper ───────────────────────────────────────────────
const API_BASE = '/api';

const api = {
  // Generic request
  async req(method, path, body = null) {
    const token = localStorage.getItem('lp_token');
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    if (token) opts.headers['Authorization'] = `Bearer ${token}`;
    if (body)  opts.body = JSON.stringify(body);

    const res = await fetch(API_BASE + path, opts);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  },

  // Auth
  register: (payload)  => api.req('POST', '/auth/register', payload),
  login:    (payload)  => api.req('POST', '/auth/login', payload),
  me:       ()         => api.req('GET',  '/auth/me'),

  // Courses
  getCourses:  (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return api.req('GET', '/courses' + (qs ? '?' + qs : ''));
  },
  getCourse:   (id)    => api.req('GET',  `/courses/${id}`),
  enroll:      (id)    => api.req('POST', `/courses/${id}/enroll`),
  saveProgress:(id, b) => api.req('PUT',  `/courses/${id}/progress`, b),

  // Users
  dashboard:   ()      => api.req('GET',  '/users/dashboard'),
  updateProfile:(b)    => api.req('PUT',  '/users/profile', b),
};
