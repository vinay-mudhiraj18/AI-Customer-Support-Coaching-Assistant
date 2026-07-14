import api from './api'

export const reportService = {
  generate: (sessionId) => api.post(`/reports/${sessionId}/generate`).then(r => r.data),
  get: (sessionId) => api.get(`/reports/${sessionId}`).then(r => r.data),
  getAnalytics: () => api.get(`/reports/analytics`).then(r => r.data),
}
