import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ── Auth API calls ────────────────────────────────────────────
export const authAPI = {
  register:       (data)   => api.post('/auth/register', data),
  verifyEmail:    (data)   => api.post('/auth/verify-email', data),
  resendEmailOtp: (data)   => api.post('/auth/resend-email-otp', data),
  login:          (data)   => api.post('/auth/login', data),
  sendPhoneOtp:   (data)   => api.post('/auth/send-phone-otp', data),
  verifyPhone:    (data)   => api.post('/auth/verify-phone', data),
  getProfile:     ()       => api.get('/auth/profile'),
}

export default api
