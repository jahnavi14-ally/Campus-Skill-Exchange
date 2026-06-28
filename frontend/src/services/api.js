import axios from 'axios'

const BASE_URL = '/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// ─── Request interceptor: attach JWT ─────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

// ─── Response interceptor: handle 401 ────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ────────────────────────────────────────────────────────
// AUTH
// ────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  me:       ()     => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
}

// ────────────────────────────────────────────────────────
// SKILLS
// ────────────────────────────────────────────────────────
export const skillsAPI = {
  getAll:       (params) => api.get('/skills', { params }),
  getById:      (id)     => api.get(`/skills/${id}`),
  getMy:        (params) => api.get('/skills/my', { params }),
  getByUser:    (userId, params) => api.get(`/skills/user/${userId}`, { params }),
  getCategories: ()      => api.get('/skills/categories'),
  add:          (data)   => api.post('/skills', data),
  update:       (id, data) => api.put(`/skills/${id}`, data),
  delete:       (id)     => api.delete(`/skills/${id}`),
}

// ────────────────────────────────────────────────────────
// MATCHES
// ────────────────────────────────────────────────────────
export const matchesAPI = {
  getMyMatches:   ()          => api.get('/matches'),
  getForUser:     (userId)    => api.get(`/matches/user/${userId}`),
  usersOffering:  (skill)     => api.get('/matches/offering', { params: { skill } }),
  suggestions:    ()          => api.get('/matches/suggestions'),
}

// ────────────────────────────────────────────────────────
// EXCHANGES
// ────────────────────────────────────────────────────────
export const exchangesAPI = {
  create:   (data)       => api.post('/exchanges/create', data),
  getAll:   (params)     => api.get('/exchanges', { params }),
  getSent:  ()           => api.get('/exchanges/sent'),
  getReceived: ()        => api.get('/exchanges/received'),
  getById:  (id)         => api.get(`/exchanges/${id}`),
  accept:   (id)         => api.patch(`/exchanges/${id}/accept`),
  reject:   (id)         => api.patch(`/exchanges/${id}/reject`),
  complete: (id)         => api.patch(`/exchanges/${id}/complete`),
  cancel:   (id)         => api.patch(`/exchanges/${id}/cancel`),
}

export default api