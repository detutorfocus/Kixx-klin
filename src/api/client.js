// src/api/client.js — single axios instance for all API calls
import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token from localStorage on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kk_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Auto-logout on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('kk_token')
      window.location.href = '/admin'
    }
    return Promise.reject(err)
  }
)

export const WS_URL = BASE_URL.replace(/^http/, 'ws')

// ── Booking endpoints ──────────────────────────────────────────────────────────
export const bookingApi = {
  create: (data)          => api.post('/api/bookings', data),
  list:   (status)        => api.get('/api/bookings', { params: status ? { status } : {} }),
  get:    (id)            => api.get(`/api/bookings/${id}`),
  updateStatus: (id, st)  => api.patch(`/api/bookings/${id}/status`, { status: st }),
  delete: (id)            => api.delete(`/api/bookings/${id}`),
  schedule: ()            => api.get('/api/bookings/schedule/all'),
  addSchedule: (data)     => api.post('/api/bookings/schedule', data),
}

// ── Admin / email endpoints ────────────────────────────────────────────────────
export const adminApi = {
  login:            (u, p)    => api.post('/api/admin/login', { username: u, password: p }),
  me:               ()        => api.get('/api/admin/me'),
  stats:            ()        => api.get('/api/admin/stats'),
  emails:           ()        => api.get('/api/admin/emails'),
  markRead:         (id)      => api.patch(`/api/admin/emails/${id}/read`),
  deleteEmail:      (id)      => api.delete(`/api/admin/emails/${id}`),
  sendEmail:        (data)    => api.post('/api/admin/emails/send', data),
  templates:        ()        => api.get('/api/admin/templates'),
  toggleTemplate:   (id, val) => api.patch(`/api/admin/templates/${id}/toggle`, { is_active: val }),
}

// ── Portfolio endpoints ────────────────────────────────────────────────────────
export const portfolioApi = {
  list:          (params)   => api.get('/api/portfolio', { params }),
  adminList:     ()         => api.get('/api/portfolio/admin/all'),
  uploadSingle:  (formData) => api.post('/api/portfolio/upload/single',      formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  uploadBA:      (formData) => api.post('/api/portfolio/upload/before-after', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  toggleFeatured:(id)       => api.patch(`/api/portfolio/${id}/featured`),
  delete:        (id)       => api.delete(`/api/portfolio/${id}`),
}
export const chatApi = {
  sessions:  ()            => api.get('/api/chat/sessions'),
  messages:  (sessionId)   => api.get(`/api/chat/sessions/${sessionId}/messages`),
}

// ── Reviews endpoints ──────────────────────────────────────────────────────────
export const reviewApi = {
  list:    ()     => api.get('/api/reviews'),
  submit:  (data) => api.post('/api/reviews', data),
  adminAll:()     => api.get('/api/reviews/admin/all'),
  approve: (id)   => api.patch(`/api/reviews/${id}/approve`),
  delete:  (id)   => api.delete(`/api/reviews/${id}`),
}
